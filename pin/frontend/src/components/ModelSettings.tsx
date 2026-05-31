import { useState, useEffect } from 'react'
import { useModelSettings } from '../hooks/useModelSettings'

/** 根据模型名反查 API Base URL，支持手动输入时自动匹配 */
function guessApiBase(modelName: string): string | null {
  const lower = modelName.toLowerCase().trim()
  if (!lower) return null
  if (lower.includes('gpt-') || lower.includes('o1-') || lower.includes('o3-')) return 'https://api.openai.com/v1'
  if (lower.includes('claude')) return 'https://api.anthropic.com/v1'
  if (lower.includes('deepseek')) return 'https://api.deepseek.com/v1'
  if (lower.includes('qwen')) return 'https://dashscope.aliyuncs.com/compatible-mode/v1'
  if (lower.includes('glm')) return 'https://open.bigmodel.cn/api/paas/v4'
  if (lower.includes('moonshot')) return 'https://api.moonshot.cn/v1'
  return null
}

export default function ModelSettingsPanel() {
  const { settings, config, isConfigured, open, setOpen, setMode, persist, getActiveModelLabel } = useModelSettings()

  // 本地草稿状态 — 编辑时修改草稿，点确认后统一保存
  const [draft, setDraft] = useState({ model: '', api_base: '', api_key: '' })
  const [manualModel, setManualModel] = useState('')

  // 面板打开时从已保存 settings 初始化草稿
  useEffect(() => {
    if (open) {
      const isPreset = config?.models.some(m => m.value === settings.model)
      if (isPreset || !settings.model) {
        setDraft({ model: settings.model, api_base: settings.api_base, api_key: settings.api_key })
        setManualModel('')
      } else {
        setDraft({ model: '__other__', api_base: settings.api_base, api_key: settings.api_key })
        setManualModel(settings.model)
      }
    }
  }, [open, config, settings])

  const handleConfirm = () => {
    const finalModel = draft.model === '__other__' ? manualModel.trim() : draft.model
    persist({
      mode: 'custom',
      model: finalModel,
      api_base: draft.api_base,
      api_key: draft.api_key,
    })
    setOpen(false)
  }

  const handleCancel = () => {
    setOpen(false)
  }

  // 草稿是否有效
  const draftValid =
    (draft.model === '__other__' ? manualModel.trim() : draft.model.trim()) &&
    draft.api_base.trim() &&
    draft.api_key.trim()

  return (
    <div className="relative">
      {/* 触发按钮 */}
      <button
        onClick={() => setOpen(!open)}
        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-1.5 ${
          settings.mode === 'custom'
            ? isConfigured
              ? 'bg-accent-50 text-accent-700 border border-accent-200'
              : 'bg-red-50 text-red-700 border border-red-300'
            : isConfigured
              ? 'text-stone-400 hover:bg-stone-100 border border-transparent'
              : 'bg-red-50 text-red-700 border border-red-300'
        }`}
        title={isConfigured ? '模型设置' : '模型未配置 — 点击设置'}
      >
        {/* 脉冲红灯指示器 */}
        {!isConfigured && (
          <span className="relative flex h-2 w-2 mr-0.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
          </span>
        )}
        <span className="text-base">
          {settings.mode === 'custom'
            ? isConfigured ? '⚙️' : '⚠️'
            : isConfigured ? '🔧' : '⚠️'
          }
        </span>
        <span className="hidden sm:inline">
          {isConfigured
            ? getActiveModelLabel()
            : settings.mode === 'custom'
              ? '未配置 Key'
              : '模型未配置'
          }
        </span>
        <svg className="w-3 h-3 ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* 下拉面板 */}
      {open && (
        <>
          {/* 蒙层 */}
          <div className="fixed inset-0 z-40" onClick={handleCancel} />
          {/* 面板 */}
          <div className="absolute right-0 top-full mt-2 w-80 glass-panel rounded-xl p-5 space-y-4 animate-scale-in z-50">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-stone-800">模型设置</h3>
              <button
                onClick={handleCancel}
                className="text-stone-300 hover:text-stone-500 text-lg leading-none transition-colors"
              >
                ✕
              </button>
            </div>

            {/* 模式切换 */}
            <div className="flex bg-stone-100 rounded-lg p-1">
              <button
                onClick={() => setMode('default')}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all duration-300 ${
                  settings.mode === 'default'
                    ? 'bg-white text-stone-800 shadow-sm'
                    : 'text-stone-400 hover:text-stone-600'
                }`}
              >
                默认模型
              </button>
              <button
                onClick={() => setMode('custom')}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition-all duration-300 ${
                  settings.mode === 'custom'
                    ? 'bg-white text-stone-800 shadow-sm'
                    : 'text-stone-400 hover:text-stone-600'
                }`}
              >
                自定义 API Key
              </button>
            </div>

            {settings.mode === 'default' ? (
              isConfigured ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-700">
                  <div className="flex items-center gap-1.5 font-medium mb-0.5">
                    <span className="relative flex h-2 w-2">
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                    </span>
                    模型已配置
                  </div>
                  {config && (
                    <span className="block text-xs text-green-500">
                      {config.default_model} @ {config.default_api_base}
                    </span>
                  )}
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700 space-y-2">
                  <div className="flex items-center gap-1.5 font-medium">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                    </span>
                    服务端未配置 API Key
                  </div>
                  <p className="text-xs text-red-500 leading-relaxed">
                    请在 <code className="bg-red-100 px-1 rounded">backend/.env</code> 中设置
                    <code className="bg-red-100 px-1 rounded ml-1">LLM_API_KEY=sk-你的key</code>
                  </p>
                  <p className="text-xs text-red-500">
                    或切换到「自定义 API Key」模式，在前端填入你的密钥。
                  </p>
                </div>
              )
            ) : (
              <div className="space-y-3">
                {/* 自定义模式下的配置提示 */}
                {!draftValid && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-700 space-y-1">
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="relative flex h-2 w-2">
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500" />
                      </span>
                      请填写下方配置
                    </div>
                    <p className="text-xs text-amber-500">
                      需要填入模型、API Base URL 和 API Key，然后点击确认
                    </p>
                  </div>
                )}

                {/* 模型选择 */}
                <div>
                  <label className="block text-xs font-medium text-stone-400 mb-1">模型</label>
                  <select
                    value={draft.model}
                    onChange={e => {
                      const val = e.target.value
                      setManualModel('')
                      if (val === '__other__') {
                        setDraft(prev => ({ ...prev, model: val }))
                      } else {
                        // 自动填充 API Base
                        const provider = config?.models.find(m => m.value === val)?.provider
                        const apiBase = (provider && config?.api_base_templates[provider]) || ''
                        setDraft(prev => ({
                          ...prev,
                          model: val,
                          api_base: apiBase || prev.api_base,
                        }))
                      }
                    }}
                    className="w-full p-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-300/50 focus:border-transparent outline-none transition-all duration-300 bg-white"
                  >
                    <option value="">-- 选择模型 --</option>
                    {config?.models.map(m => (
                      <option key={m.value} value={m.value}>
                        {m.label}
                      </option>
                    ))}
                    <option value="__other__">其他（手动输入）</option>
                  </select>
                  {/* 手动输入模型名 */}
                  {draft.model === '__other__' && (
                    <div className="mt-2 space-y-2">
                      <input
                        type="text"
                        value={manualModel}
                        onChange={e => {
                          const val = e.target.value
                          setManualModel(val)
                          // 自动匹配 API Base URL
                          const guessed = guessApiBase(val)
                          if (guessed && !draft.api_base.trim()) {
                            setDraft(prev => ({ ...prev, api_base: guessed }))
                          }
                        }}
                        placeholder="输入模型名称，如 gpt-4-turbo"
                        className="w-full p-2 border border-stone-300 rounded-lg text-sm focus:ring-2 focus:ring-accent-300/50 focus:border-transparent outline-none transition-all duration-300"
                      />
                      {manualModel.trim() && guessApiBase(manualModel) && (
                        <p className="text-xs text-accent-500">
                          🔍 已自动匹配 API Base: {guessApiBase(manualModel)}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {/* API Base URL */}
                <div>
                  <label className="block text-xs font-medium text-stone-400 mb-1">API Base URL</label>
                  <input
                    type="text"
                    value={draft.api_base}
                    onChange={e => setDraft(prev => ({ ...prev, api_base: e.target.value }))}
                    placeholder="https://api.deepseek.com"
                    className="w-full p-2 border border-stone-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-accent-300/50 focus:border-transparent outline-none transition-all duration-300"
                  />
                </div>

                {/* API Key */}
                <div>
                  <label className="block text-xs font-medium text-stone-400 mb-1">API Key</label>
                  <input
                    type="password"
                    value={draft.api_key}
                    onChange={e => setDraft(prev => ({ ...prev, api_key: e.target.value }))}
                    placeholder="sk-..."
                    className="w-full p-2 border border-stone-300 rounded-lg text-sm font-mono focus:ring-2 focus:ring-accent-300/50 focus:border-transparent outline-none transition-all duration-300"
                  />
                  <p className="text-xs text-stone-400 mt-1">
                    你的 Key 仅保存在浏览器本地，每次请求时经后端转发
                  </p>
                </div>

                {/* 确认按钮 */}
                <button
                  onClick={handleConfirm}
                  disabled={!draftValid}
                  className={`w-full py-2.5 rounded-lg text-sm font-medium transition-all duration-300 flex items-center justify-center gap-1.5 ${
                    draftValid
                      ? 'bg-accent-600 text-white hover:bg-accent-700 active:scale-[0.98]'
                      : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                  }`}
                >
                  <span>✅</span> 确认配置
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
