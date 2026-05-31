import { useState, useRef } from 'react'
import ReactMarkdown from 'react-markdown'
import * as api from '../services/api'
import type { Question } from '../types'
import { useModelSettings } from '../hooks/useModelSettings'

type Stage = 'input' | 'generating' | 'answering' | 'grading' | 'done'

export default function InterviewPage({ disabled = false }: { disabled?: boolean }) {
  const [stage, setStage] = useState<Stage>('input')
  const [error, setError] = useState('')
  const { getRequestSettings, getActiveModelLabel } = useModelSettings()
  const jdFileRef = useRef<HTMLInputElement>(null)
  const resumeFileRef = useRef<HTMLInputElement>(null)

  // JD 输入
  const [jdText, setJdText] = useState('')
  const [jdUploading, setJdUploading] = useState(false)

  // 简历（可选）
  const [resumeText, setResumeText] = useState('')
  const [resumeUploading, setResumeUploading] = useState(false)

  // 题量
  const [questionCount, setQuestionCount] = useState(5)

  // 题目 & 回答
  const [questions, setQuestions] = useState<Question[]>([])
  const [answers, setAnswers] = useState<Record<number, string>>({})

  // 评分结果
  const [grading, setGrading] = useState('')

  // ─── JD 上传 ───
  const handleJdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setJdUploading(true)
    setError('')
    try {
      const data = await api.uploadJd(file)
      setJdText(data.content)
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setJdUploading(false)
    }
  }

  // ─── 简历上传（可选） ───
  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setResumeUploading(true)
    setError('')
    try {
      const data = await api.uploadResume(file)
      setResumeText(data.content)
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setResumeUploading(false)
    }
  }

  // ─── 生成题目 ───
  const handleGenerate = async () => {
    if (!jdText.trim()) {
      setError('请输入或上传岗位 JD')
      return
    }
    const settings = getRequestSettings()
    if (settings === null) {
      setError('自定义模型配置不完整，请检查 API Key、API Base URL 和模型名称是否都已填写')
      return
    }
    setError('')
    setStage('generating')
    try {
      const data = await api.generateQuestions(jdText, resumeText, questionCount, settings)
      setQuestions(data.questions)
      setAnswers({})
      setStage('answering')
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err))
      setStage('input')
    }
  }

  // ─── 提交评分 ───
  const handleSubmit = async () => {
    const settings = getRequestSettings()
    if (settings === null) {
      setError('自定义模型配置不完整，请检查 API Key、API Base URL 和模型名称是否都已填写')
      return
    }
    setError('')
    setStage('grading')
    try {
      const answerList = questions.map((q) => ({
        index: q.index,
        answer: answers[q.index] || '(未作答)',
      }))
      const data = await api.gradeAnswers(questions, answerList, jdText, settings)
      setGrading(data.grading)
      setStage('done')
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err))
      setStage('answering')
    }
  }

  // ─── 重置 ───
  const handleReset = () => {
    setStage('input')
    setJdText('')
    setResumeText('')
    setQuestions([])
    setAnswers({})
    setGrading('')
    setError('')
    if (jdFileRef.current) jdFileRef.current.value = ''
    if (resumeFileRef.current) resumeFileRef.current.value = ''
  }

  const allAnswered = questions.length > 0 && questions.every((q) => (answers[q.index] || '').trim())

  return (
    <div className="max-w-4xl mx-auto">
      {/* 标题 */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-stone-800 mb-3">🎯 AI 模拟面试</h1>
        <p className="text-stone-500">
          输入岗位 JD，AI 为你生成个性化面试题
        </p>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm flex items-start gap-2 animate-scale-in">
          <span className="shrink-0">⚠️</span>
          <span>{error}</span>
          <button onClick={() => setError('')} className="ml-auto shrink-0 text-red-400 hover:text-red-600 transition-colors">✕</button>
        </div>
      )}

      {/* ─── 输入区 ─── */}
      {stage === 'input' && (
        <div className="space-y-6">
          {/* JD 输入 */}
          <div className="bg-white/80 rounded-xl border border-stone-200 p-6 shadow-card space-y-4">
            <h2 className="font-semibold text-stone-700">📌 岗位 JD（必填）</h2>

            {/* 粘贴文本 */}
            <textarea
              className="w-full h-40 p-4 border border-stone-300 rounded-xl resize-y text-sm focus:ring-2 focus:ring-accent-300/50 focus:border-transparent outline-none transition-all duration-300"
              placeholder={`在此粘贴岗位 JD 描述...

例如：
招聘岗位：前端开发工程师
岗位要求：
1. 熟练掌握 React / TypeScript
2. 有 3 年以上前端开发经验
3. 熟悉前端性能优化...`}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
            />

            {/* 或上传文件 */}
            <div className="flex items-center gap-3">
              <span className="text-sm text-stone-400">或者上传 JD 文件：</span>
              <label className="px-4 py-2 bg-stone-100 rounded-lg text-sm cursor-pointer hover:bg-stone-200 transition-all duration-300">
                {jdUploading ? '上传中...' : '📁 选择文件'}
                <input type="file" ref={jdFileRef} accept=".pdf,.doc,.docx" className="hidden" onChange={handleJdUpload} />
              </label>
              {jdText && (
                <span className="text-xs text-green-600">✅ 已加载 {jdText.length} 字</span>
              )}
            </div>
          </div>

          {/* 简历上传（可选） */}
          <div className="bg-white/80 rounded-xl border border-stone-200 p-6 shadow-card space-y-3">
            <h2 className="font-semibold text-stone-700">📄 简历上传（可选）</h2>
            <p className="text-sm text-stone-400">上传简历后，AI 会针对你的项目经历出更精准的追问</p>
            <label className="inline-block px-4 py-2 bg-stone-100 rounded-lg text-sm cursor-pointer hover:bg-stone-200 transition-all duration-300">
              {resumeUploading ? '上传中...' : '📁 上传简历'}
              <input type="file" ref={resumeFileRef} accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} />
            </label>
            {resumeText && (
              <p className="text-xs text-green-600">✅ 简历已加载 ({resumeText.length} 字)</p>
            )}
          </div>

          {/* 题量选择 */}
          <div className="bg-white/80 rounded-xl border border-stone-200 p-6 shadow-card space-y-3">
            <h2 className="font-semibold text-stone-700">🔢 面试题量</h2>
            <div className="flex gap-3 flex-wrap">
              {[3, 5, 8, 10, 15].map((n) => (
                <button
                  key={n}
                  onClick={() => setQuestionCount(n)}
                  className={`px-5 py-2 rounded-lg text-sm font-medium active:scale-[0.95] transition-all duration-300 ${
                    questionCount === n
                      ? 'bg-accent-600 text-white shadow-[0_0_12px_rgba(108,105,186,0.25)]'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  {n} 道
                </button>
              ))}
            </div>
          </div>

          {/* 开始按钮 */}
          {disabled ? (
            <div className="w-full p-4 bg-red-50 border-2 border-dashed border-red-200 rounded-xl text-center space-y-2">
              <p className="text-red-600 text-sm font-medium">⛔ 模型未配置，无法生成面试题</p>
              <p className="text-red-400 text-xs">
                请点击右上角 <span className="text-red-500 font-medium">⚠️ 模型未配置</span> 按钮完成配置
              </p>
            </div>
          ) : (
            <button
              onClick={handleGenerate}
              className="w-full py-3 bg-accent-600 text-white rounded-xl font-medium hover:bg-accent-700 active:scale-[0.98] transition-all duration-300"
            >
              <div className="flex items-center justify-center gap-2">
                <span>🚀</span> 生成面试题
              </div>
              <div className="text-xs text-accent-200 mt-0.5">
                模型：{getActiveModelLabel()}
              </div>
            </button>
          )}
        </div>
      )}

      {/* ─── 生成中 ─── */}
      {stage === 'generating' && (
        <div className="flex flex-col items-center gap-4 py-16 animate-fade-in">
          <div className="w-12 h-12 border-4 border-accent-200 border-t-accent-600 rounded-full animate-spin" />
          <p className="text-stone-600 font-medium">面试出题Agent 正在生成个性化题目...</p>
          <p className="text-stone-400 text-sm">
            正在使用 <span className="text-accent-500 font-medium">{getActiveModelLabel()}</span>
            ，请稍候
          </p>
        </div>
      )}

      {/* ─── 答题区 ─── */}
      {stage === 'answering' && (
        <div className="space-y-6 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-stone-700">
              📝 共 {questions.length} 道题，请逐一作答
            </h2>
            <button onClick={handleReset} className="text-sm text-stone-400 hover:text-stone-600 transition-colors">
              重新开始
            </button>
          </div>

          {questions.map((q) => (
            <div key={q.index} className="bg-white/80 rounded-xl border border-stone-200 p-5 shadow-card hover-lift space-y-3">
              <div className="flex items-start gap-3">
                <span
                  className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                    answers[q.index]?.trim()
                      ? 'bg-green-100 text-green-700'
                      : 'bg-accent-100 text-accent-700'
                  }`}
                >
                  {q.index}
                </span>
                <div className="flex-1">
                  <span className="text-xs text-accent-600 font-medium bg-accent-50 px-2 py-0.5 rounded">
                    {q.type}
                  </span>
                  <p className="mt-2 text-stone-800 font-medium">{q.question}</p>
                  <p className="mt-1 text-xs text-stone-400">考察点：{q.inspect_point}</p>
                </div>
              </div>

              {/* 回答输入 */}
              <textarea
                className="w-full p-3 border border-stone-200 rounded-lg resize-y text-sm focus:ring-2 focus:ring-accent-300/50 focus:border-transparent outline-none transition-all duration-300"
                rows={3}
                placeholder="在此输入你的回答..."
                value={answers[q.index] || ''}
                onChange={(e) =>
                  setAnswers((prev) => ({ ...prev, [q.index]: e.target.value }))
                }
              />

            </div>
          ))}

          {/* 提交按钮 */}
          {disabled ? (
            <div className="w-full p-4 bg-red-50 border-2 border-dashed border-red-200 rounded-xl text-center space-y-2">
              <p className="text-red-600 text-sm font-medium">⛔ 模型未配置，无法提交评分</p>
              <p className="text-red-400 text-xs">
                你的回答已保存在当前页面，配置完成后即可提交评分
              </p>
            </div>
          ) : (
            <>
              <button
                onClick={handleSubmit}
                disabled={!allAnswered}
                className={`w-full py-3 rounded-xl font-medium transition-all duration-300 ${
                  allAnswered
                    ? 'bg-green-600 text-white hover:bg-green-700 active:scale-[0.98]'
                    : 'bg-stone-200 text-stone-400 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <span>📊</span> 提交全部回答，开始评分
                </div>
                {allAnswered && (
                  <div className="text-xs text-green-200 mt-0.5">
                    模型：{getActiveModelLabel()}
                  </div>
                )}
              </button>
              {!allAnswered && (
                <p className="text-center text-xs text-stone-400">
                  请完成全部 {questions.length} 道题后再提交
                </p>
              )}
            </>
          )}
        </div>
      )}

      {/* ─── 评分中 ─── */}
      {stage === 'grading' && (
        <div className="flex flex-col items-center gap-4 py-16 animate-fade-in">
          <div className="w-12 h-12 border-4 border-accent-200 border-t-accent-600 rounded-full animate-spin" />
          <p className="text-stone-600 font-medium">面试评分Agent 正在逐题打分...</p>
          <p className="text-stone-400 text-sm">
            正在使用 <span className="text-accent-500 font-medium">{getActiveModelLabel()}</span>
            ，请稍候
          </p>
        </div>
      )}

      {/* ─── 评分结果 ─── */}
      {stage === 'done' && (
        <div className="space-y-4 animate-fade-in-up">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-green-700">✅ 面试评分完成</h2>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-stone-100 text-stone-600 rounded-lg text-sm font-medium hover:bg-stone-200 active:scale-[0.98] transition-all duration-300"
            >
              再来一次
            </button>
          </div>

          <div className="bg-white/80 rounded-xl border border-stone-200 p-6 shadow-card markdown-body">
            <ReactMarkdown>{grading}</ReactMarkdown>
          </div>

          {/* 折叠的题目回顾 */}
          <details className="bg-white/80 rounded-xl border border-stone-200 p-4 shadow-card">
            <summary className="cursor-pointer font-medium text-stone-600 select-none">
              📋 查看题目与回答回顾
            </summary>
            <div className="mt-4 space-y-4">
              {questions.map((q) => (
                <div key={q.index} className="p-3 bg-stone-50 rounded-lg">
                  <p className="text-sm font-medium text-stone-700">
                    第{q.index}题 ({q.type})：{q.question}
                  </p>
                  <p className="mt-2 text-sm text-stone-500">
                    <span className="text-stone-400">你的回答：</span>
                    {answers[q.index] || '(未作答)'}
                  </p>
                </div>
              ))}
            </div>
          </details>
        </div>
      )}
    </div>
  )
}
