import { useState, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import * as api from '../services/api'
import { useModelSettings } from '../hooks/useModelSettings'

type Stage = 'upload' | 'parsed' | 'analyzing' | 'done'

export default function ResumePage({ disabled = false }: { disabled?: boolean }) {
  const [stage, setStage] = useState<Stage>('upload')
  const [fileName, setFileName] = useState('')
  const [rawContent, setRawContent] = useState('')
  const [analysis, setAnalysis] = useState('')
  const [error, setError] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)
  const { getRequestSettings, getActiveModelLabel } = useModelSettings()

  // ─── 上传简历 ───
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')
    setUploading(true)
    try {
      const data = await api.uploadResume(file)
      setFileName(data.filename)
      setRawContent(data.content)
      setStage('parsed')
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setUploading(false)
    }
  }

  // ─── 开始分析 ───
  const handleAnalyze = async () => {
    const settings = getRequestSettings()
    if (settings === null) {
      setError('自定义模型配置不完整，请检查 API Key、API Base URL 和模型名称是否都已填写')
      return
    }
    setError('')
    setStage('analyzing')
    try {
      const data = await api.analyzeResume(rawContent, settings)
      setAnalysis(data.analysis)
      setStage('done')
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err))
      setStage('parsed')
    }
  }

  // ─── 导出 PDF ───
  const handleExportPdf = async () => {
    // 提取优化版简历部分（【✨ 优化版简历】之后的内容）
    const idx = analysis.indexOf('【✨ 优化版简历】')
    const content = idx > -1 ? analysis.slice(idx) : analysis

    try {
      setError('')
      const blob = await api.exportResumePdf(content)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = '优化简历.pdf'
      a.click()
      URL.revokeObjectURL(url)
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err))
    }
  }

  // ─── 重置 ───
  const handleReset = () => {
    setStage('upload')
    setFileName('')
    setRawContent('')
    setAnalysis('')
    setError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 标题 */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-stone-800 mb-3">📄 AI 简历优化</h1>
        <p className="text-stone-500">
          上传简历文件，AI 将深度诊断并输出优化版本
        </p>
      </div>

      {/* 进度指示 */}
      <div className="flex justify-center gap-2 mb-10">
        {(['upload', 'parsed', 'analyzing', 'done'] as Stage[]).map((s, i) => (
          <div key={s} className="flex items-center gap-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-500 ${
                stage === s
                  ? 'bg-accent-600 text-white shadow-[0_0_12px_rgba(108,105,186,0.3)]'
                  : stage === 'done' && i <= 3
                  ? 'bg-green-500 text-white'
                  : stage === 'analyzing' && i <= 2
                  ? 'bg-accent-400 text-white'
                  : stage === 'parsed' && i <= 1
                  ? 'bg-accent-400 text-white'
                  : 'bg-stone-200 text-stone-400'
              }`}
            >
              {i + 1}
            </div>
            <span className="text-xs text-stone-400 hidden sm:inline">
              {['上传', '解析', 'AI分析', '完成'][i]}
            </span>
            {i < 3 && <div className="w-6 h-px bg-stone-300 mx-1" />}
          </div>
        ))}
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-2 animate-scale-in">
          <span className="shrink-0">⚠️</span>
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto shrink-0 text-red-400 hover:text-red-600 transition-colors">
            ✕
          </button>
        </div>
      )}

      {/* ─── 上传区 ─── */}
      {stage === 'upload' && (
        <div
          className="glass-card border-2 border-dashed border-stone-300 rounded-2xl p-14 text-center hover:border-accent-300 transition-all duration-300 cursor-pointer"
          onClick={() => fileRef.current?.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept=".pdf,.doc,.docx"
            className="hidden"
            onChange={handleUpload}
          />
          {uploading ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-accent-200 border-t-accent-600 rounded-full animate-spin" />
              <p className="text-stone-400">正在解析文件...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-16 h-16 bg-brand-50 rounded-2xl flex items-center justify-center text-3xl">
                📤
              </div>
              <p className="text-stone-700 font-medium">点击上传简历文件</p>
              <p className="text-stone-400 text-sm">支持 PDF、Word (.docx) 格式，文件不超过 10MB</p>
            </div>
          )}
        </div>
      )}

      {/* ─── 解析结果预览 ─── */}
      {stage === 'parsed' && (
        <div className="space-y-4 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-stone-700">
              📋 文件解析完成 — {fileName}
            </h2>
            <button
              onClick={handleReset}
              className="text-sm text-stone-400 hover:text-stone-600 transition-colors"
            >
              重新上传
            </button>
          </div>
          <div className="bg-white/80 rounded-xl border border-stone-200 p-5 shadow-card max-h-64 overflow-y-auto">
            <pre className="text-sm text-stone-600 whitespace-pre-wrap font-sans">
              {rawContent.slice(0, 2000)}
              {rawContent.length > 2000 && '\n\n... (内容过长，已截断预览)'}
            </pre>
          </div>
          {disabled ? (
            <div className="w-full p-4 bg-red-50 border-2 border-dashed border-red-200 rounded-xl text-center space-y-2">
              <p className="text-red-600 text-sm font-medium">⛔ 模型未配置，无法启动 AI 分析</p>
              <p className="text-red-400 text-xs">
                请点击右上角 <span className="text-red-500 font-medium">⚠️ 模型未配置</span> 按钮完成配置
              </p>
            </div>
          ) : (
            <button
              onClick={handleAnalyze}
              className="w-full py-3 bg-accent-600 text-white rounded-xl font-medium hover:bg-accent-700 active:scale-[0.98] transition-all duration-300"
            >
              <div className="flex items-center justify-center gap-2">
                <span>🤖</span> 开始 AI 诊断分析
              </div>
              <div className="text-xs text-accent-200 mt-0.5">
                模型：{getActiveModelLabel()}
              </div>
            </button>
          )}
        </div>
      )}

      {/* ─── AI 分析中 ─── */}
      {stage === 'analyzing' && (
        <div className="flex flex-col items-center gap-4 py-16 animate-fade-in">
          <div className="w-12 h-12 border-4 border-accent-200 border-t-accent-600 rounded-full animate-spin" />
          <p className="text-stone-600 font-medium">AI Agent 正在分析你的简历...</p>
          <p className="text-stone-400 text-sm">
            正在使用 <span className="text-accent-500 font-medium">{getActiveModelLabel()}</span>
            ，请稍候
          </p>
        </div>
      )}

      {/* ─── 结果展示 ─── */}
      {stage === 'done' && (
        <div className="space-y-4 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-green-700">✅ AI 分析完成</h2>
            <div className="flex gap-2">
              <button
                onClick={handleExportPdf}
                className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 active:scale-[0.98] transition-all duration-300 flex items-center gap-1"
              >
                📥 导出 PDF
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2 bg-stone-100 text-stone-600 rounded-lg text-sm font-medium hover:bg-stone-200 active:scale-[0.98] transition-all duration-300"
              >
                重新上传
              </button>
            </div>
          </div>

          <div className="bg-white/80 rounded-xl border border-stone-200 p-6 shadow-card markdown-body">
            <ReactMarkdown>{analysis}</ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  )
}
