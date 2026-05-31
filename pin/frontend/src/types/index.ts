/** 模型配置 */
export interface ModelOption {
  value: string
  label: string
  provider: string
}

export interface ModelSettings {
  /** "default" | "custom" */
  mode: 'default' | 'custom'
  api_key: string
  api_base: string
  model: string
}

export interface ModelsConfig {
  default_model: string
  default_api_base: string
  models: ModelOption[]
  api_base_templates: Record<string, string>
}

export interface ConfigStatus {
  configured: boolean
  reason?: string
  default_model: string
  default_api_base: string
}

/** 面试题 */
export interface Question {
  index: number
  type: string
  question: string
  inspect_point: string
}

/** 用户答题 */
export interface Answer {
  index: number
  answer: string
}

/** 简历上传响应 */
export interface ResumeUpload {
  filename: string
  content: string
  char_count: number
}

/** 简历分析响应 */
export interface ResumeAnalysis {
  analysis: string
}

/** 出题响应 */
export interface QuestionGen {
  questions: Question[]
  count: number
}

/** 评分响应 */
export interface GradingResult {
  grading: string
}

/** JD上传响应 */
export interface JdUpload {
  filename: string
  content: string
}

/** 语音识别响应 */
export interface Transcription {
  text: string
}
