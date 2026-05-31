/** API 请求封装 */

const BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || `请求失败: ${res.status}`)
  }
  return res.json()
}

// ─── 配置状态 ───

export interface ConfigStatus {
  configured: boolean
  reason?: string
  default_model: string
  default_api_base: string
}

export async function fetchConfigStatus(): Promise<ConfigStatus> {
  const res = await fetch(`${BASE}/config/status`)
  if (!res.ok) throw new Error(`配置状态查询失败: ${res.status}`)
  return res.json()
}

// ─── 简历 ───

export async function uploadResume(file: File) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${BASE}/resume/upload`, { method: 'POST', body: form })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || '上传失败')
  }
  return res.json()
}

export async function analyzeResume(content: string, modelSettings?: Record<string, string>) {
  return request<{ analysis: string }>('/resume/analyze', {
    method: 'POST',
    body: JSON.stringify({ content, model_settings: modelSettings || {} }),
  })
}

export async function exportResumePdf(content: string): Promise<Blob> {
  const res = await fetch(`${BASE}/resume/export-pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ content }),
  })
  if (!res.ok) throw new Error('PDF导出失败')
  return res.blob()
}

// ─── 面试 ───

export async function generateQuestions(
  jdText: string,
  resumeText: string,
  count: number,
  modelSettings?: Record<string, string>,
) {
  return request<{ questions: any[]; count: number }>('/interview/generate-questions', {
    method: 'POST',
    body: JSON.stringify({ jd_text: jdText, resume_text: resumeText, count, model_settings: modelSettings || {} }),
  })
}

export async function uploadJd(file: File) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${BASE}/interview/upload-jd`, { method: 'POST', body: form })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || '上传失败')
  }
  return res.json()
}

export async function gradeAnswers(
  questions: any[],
  answers: { index: number; answer: string }[],
  jdText: string,
  modelSettings?: Record<string, string>,
) {
  return request<{ grading: string }>('/interview/grade', {
    method: 'POST',
    body: JSON.stringify({ questions, answers, jd_text: jdText, model_settings: modelSettings || {} }),
  })
}
