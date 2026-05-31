"""配置相关 API —— 返回默认模型信息（绝不暴露 API Key）"""

from fastapi import APIRouter
import config

router = APIRouter(prefix="/api/config", tags=["config"])

# 内置模型选项
BUILTIN_MODELS = [
    {"value": "glm-4.7-flash", "label": "GLM-4.7 Flash（默认）", "provider": "zhipu"},
    {"value": "glm-4-plus", "label": "GLM-4 Plus", "provider": "zhipu"},
    {"value": "deepseek-v4-pro", "label": "DeepSeek V4 Pro", "provider": "deepseek"},
    {"value": "deepseek-chat", "label": "DeepSeek Chat", "provider": "deepseek"},
    {"value": "gpt-4o", "label": "GPT-4o", "provider": "openai"},
    {"value": "gpt-4o-mini", "label": "GPT-4o Mini", "provider": "openai"},
    {"value": "claude-opus-4-7", "label": "Claude Opus 4.7", "provider": "anthropic"},
    {"value": "claude-sonnet-4-6", "label": "Claude Sonnet 4.6", "provider": "anthropic"},
    {"value": "qwen-plus", "label": "Qwen Plus", "provider": "alibaba"},
    {"value": "moonshot-v1-8k", "label": "Moonshot v1", "provider": "moonshot"},
]

API_BASE_TEMPLATES = {
    "deepseek": "https://api.deepseek.com/v1",
    "openai": "https://api.openai.com/v1",
    "anthropic": "https://api.anthropic.com/v1",
    "alibaba": "https://dashscope.aliyuncs.com/compatible-mode/v1",
    "zhipu": "https://open.bigmodel.cn/api/paas/v4",
    "moonshot": "https://api.moonshot.cn/v1",
}


@router.get("/models")
async def get_models():
    """返回默认模型名和可选模型列表（不包含 API Key）"""
    return {
        "default_model": config.LLM_MODEL,
        "default_api_base": config.LLM_API_BASE,
        "models": BUILTIN_MODELS,
        "api_base_templates": API_BASE_TEMPLATES,
    }


@router.get("/status")
async def get_status():
    """返回默认模型配置状态（供前端判断是否可用）"""
    return config.get_config_status()
