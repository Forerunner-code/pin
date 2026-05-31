import { Link, useLocation } from 'react-router-dom'
import ResumePage from './pages/ResumePage'
import InterviewPage from './pages/InterviewPage'
import ModelSettingsPanel from './components/ModelSettings'
import { useModelSettings } from './hooks/useModelSettings'

function ConfigWarningBanner() {
  const { settings, configStatus } = useModelSettings()

  if (settings.mode === 'default' && configStatus?.configured !== false) return null
  if (settings.mode === 'custom' && settings.api_key.trim() && settings.api_base.trim() && settings.model.trim()) return null

  const reason =
    settings.mode === 'default'
      ? '服务端未配置 API Key，请联系管理员或在右上角切换到自定义模式填入你自己的密钥。'
      : '尚未填写 API Key，请点击右上角模型设置按钮完成配置。'

  return (
    <div className="bg-red-600 text-white">
      <div className="max-w-6xl mx-auto px-4 py-2.5 flex items-center gap-2.5">
        <span className="relative flex h-2.5 w-2.5 shrink-0">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-200 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white" />
        </span>
        <span className="text-sm font-medium whitespace-nowrap">AI 模型未配置</span>
        <span className="text-sm text-red-100 truncate">
          — {reason}
        </span>
      </div>
    </div>
  )
}

function Navbar() {
  const loc = useLocation()
  const isResume = loc.pathname === '/' || loc.pathname === '/resume'
  const isInterview = loc.pathname === '/interview'

  return (
    <nav className="bg-white/90 backdrop-blur-sm shadow-[0_1px_3px_rgba(0,0,0,0.04)] border-b border-stone-200/60 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-accent-600">
          <span className="text-2xl">🤖</span>
          <span>Agent聘</span>
        </Link>
        <div className="flex items-center gap-1">
          <Link
            to="/resume"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              isResume
                ? 'bg-accent-50 text-accent-700'
                : 'text-stone-500 hover:bg-stone-100'
            }`}
          >
            📄 简历优化
          </Link>
          <Link
            to="/interview"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              isInterview
                ? 'bg-accent-50 text-accent-700'
                : 'text-stone-500 hover:bg-stone-100'
            }`}
          >
            🎯 模拟面试
          </Link>
          <div className="ml-2 pl-2 border-l border-stone-200">
            <ModelSettingsPanel />
          </div>
        </div>
      </div>
    </nav>
  )
}

export default function App() {
  const loc = useLocation()
  const isResume = loc.pathname === '/' || loc.pathname === '/resume'
  const isInterview = loc.pathname === '/interview'
  const { isConfigured } = useModelSettings()

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 via-stone-50 to-accent-50/40">
      <Navbar />
      <ConfigWarningBanner />
      <main className="max-w-6xl mx-auto px-6 py-10 animate-fade-in-up">
        {/* 两个页面始终挂载，通过 hidden 切换，保证进程不中断 */}
        <div className={isResume ? '' : 'hidden'}>
          <ResumePage disabled={!isConfigured} />
        </div>
        <div className={isInterview ? '' : 'hidden'}>
          <InterviewPage disabled={!isConfigured} />
        </div>
      </main>
    </div>
  )
}
