"""全局配置 —— 从 .env 读取敏感信息，绝不硬编码"""

import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

# 智谱 GLM API（默认模型，仅后端可用）
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_API_BASE = os.getenv("LLM_API_BASE", "https://open.bigmodel.cn/api/paas/v4")
LLM_MODEL = os.getenv("LLM_MODEL", "glm-4.7-flash")

# 上传文件限制
MAX_UPLOAD_SIZE = 10 * 1024 * 1024  # 10MB


def is_configured() -> bool:
    """检查默认模型是否已配置（API Key 不为空且非占位符）"""
    key = LLM_API_KEY.strip()
    if not key:
        return False
    # 拒绝常见占位符
    placeholders = ("your-api-key", "your_api_key", "sk-your", "sk-xxx", "sk-xxxx")
    if key.lower().startswith(placeholders):
        return False
    return True


def get_config_status() -> dict:
    """返回完整的配置状态（供前端 /api/config/status 使用）"""
    key = LLM_API_KEY.strip()
    if not is_configured():
        reason = "服务端未配置 API Key，请在 backend/.env 中设置 LLM_API_KEY"
        if key:
            reason = "服务端 API Key 仍是占位符，请在 backend/.env 中替换为真实密钥"
        return {
            "configured": False,
            "reason": reason,
            "default_model": LLM_MODEL,
            "default_api_base": LLM_API_BASE,
        }
    return {
        "configured": True,
        "default_model": LLM_MODEL,
        "default_api_base": LLM_API_BASE,
    }
