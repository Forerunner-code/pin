import { useState, useEffect, useCallback } from 'react'
import type { ModelSettings, ModelsConfig, ConfigStatus } from '../types'

const STORAGE_KEY = 'agentpin_model_settings'
const SYNC_EVENT = 'agentpin:model-settings-changed'

const DEFAULTS: ModelSettings = {
  mode: 'default',
  api_key: '',
  api_base: '',
  model: '',
}

function load(): ModelSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return { ...DEFAULTS, ...parsed }
    }
  } catch { /* ignore */ }
  return { ...DEFAULTS }
}

function saveAndNotify(next: ModelSettings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }))
}

export function useModelSettings() {
  const [settings, setSettings] = useState<ModelSettings>(load)
  const [config, setConfig] = useState<ModelsConfig | null>(null)
  const [configStatus, setConfigStatus] = useState<ConfigStatus | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    fetch('/api/config/models')
      .then(r => r.json())
      .then(setConfig)
      .catch(() => {})
  }, [])

  useEffect(() => {
    let cancelled = false
    const check = () => {
      fetch('/api/config/status')
        .then(r => r.json())
        .then(s => { if (!cancelled) setConfigStatus(s) })
        .catch(() => {})
    }
    check()
    const timer = setInterval(check, 30_000)
    return () => { cancelled = true; clearInterval(timer) }
  }, [])

  // 跨组件同步：监听其他实例写入的变更
  useEffect(() => {
    const handler = (e: Event) => {
      setSettings((e as CustomEvent<ModelSettings>).detail)
    }
    window.addEventListener(SYNC_EVENT, handler)
    return () => window.removeEventListener(SYNC_EVENT, handler)
  }, [])

  /** 当前模式下 AI 是否可用 —— 自定义模式需三项都填 */
  const isConfigured =
    settings.mode === 'custom'
      ? !!(settings.api_key.trim() && settings.api_base.trim() && settings.model.trim())
      : (configStatus?.configured ?? false)

  const persist = useCallback((next: ModelSettings) => {
    saveAndNotify(next)
    setSettings(next)
  }, [])

  const setMode = useCallback((mode: ModelSettings['mode']) => {
    setSettings(prev => {
      const next = { ...prev, mode }
      saveAndNotify(next)
      return next
    })
  }, [])

  /** 获取发送给后端的 model_settings。自定义模式配置不完整时返回 null */
  const getRequestSettings = useCallback((): Record<string, string> | null => {
    if (settings.mode === 'default') return {}
    if (!settings.api_key.trim() || !settings.api_base.trim() || !settings.model.trim()) return null
    return {
      api_key: settings.api_key,
      api_base: settings.api_base,
      model: settings.model,
    }
  }, [settings])

  /** 当前激活的模型名称（人类可读）。自定义模式配置不完整时显示提示 */
  const getActiveModelLabel = useCallback((): string => {
    if (settings.mode === 'custom') {
      if (!settings.api_key.trim() || !settings.api_base.trim() || !settings.model.trim()) {
        return '自定义（未完成配置）'
      }
      const found = config?.models.find(m => m.value === settings.model)
      return found?.label ?? settings.model
    }
    const found = config?.models.find(m => m.value === configStatus?.default_model)
    return found?.label ?? configStatus?.default_model ?? config?.default_model ?? '默认模型'
  }, [settings, config, configStatus])

  return {
    settings,
    config,
    configStatus,
    isConfigured,
    open,
    setOpen,
    setMode,
    persist,
    getRequestSettings,
    getActiveModelLabel,
  }
}
