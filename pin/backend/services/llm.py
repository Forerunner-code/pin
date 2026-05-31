"""LLM 调用服务 —— 统一封装，支持用户自定义模型 / API Key"""

import httpx
import config


class ConfigError(Exception):
    """模型未配置时抛出，调用方据此向用户展示引导信息"""

    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


# ──────────────────── 底层调用 ────────────────────

async def chat(
    system_prompt: str,
    user_message: str,
    temperature: float = 0.7,
    max_tokens: int = 4096,
    *,
    api_key: str = "",
    api_base: str = "",
    model: str = "",
) -> str:
    """
    调用 LLM Chat API，返回纯文本。
    - 三个自定义参数要么全给（使用用户配置），要么全不给（使用服务端默认）；
    - 只给部分参数时拒绝执行，避免静默回退到默认模型。
    """
    user_params = [api_key.strip(), api_base.strip(), model.strip()]
    any_user_param = any(user_params)
    all_user_params = all(user_params)

    if any_user_param and not all_user_params:
        raise ConfigError(
            "自定义模型配置不完整。请同时提供 API Key、API Base URL 和模型名称，"
            "或切换到「默认模型」模式使用服务端配置。"
        )

    key = (api_key.strip() or config.LLM_API_KEY).strip()
    base = api_base or config.LLM_API_BASE
    mdl = model or config.LLM_MODEL

    if not key:
        raise ConfigError(
            "AI 模型未配置。请在 backend/.env 中设置 LLM_API_KEY，"
            "或在页面右上角切换到「自定义 API Key」模式并填入你的密钥。"
        )

    url = f"{base.rstrip('/')}/chat/completions"
    async with httpx.AsyncClient(timeout=120) as client:
        try:
            resp = await client.post(
                url,
                headers={
                    "Authorization": f"Bearer {key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": mdl,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_message},
                    ],
                    "temperature": temperature,
                    "max_tokens": max_tokens,
                },
            )
            resp.raise_for_status()
        except httpx.HTTPStatusError as e:
            detail = f"[{mdl}] {url} → HTTP {e.response.status_code}"
            try:
                body = e.response.json()
                if "error" in body:
                    detail += f": {body['error']}"
            except Exception:
                detail += f": {e.response.text[:200]}"
            raise Exception(detail)
        except httpx.RequestError as e:
            raise Exception(f"[{mdl}] 无法连接 {url}: {e}")
        data = resp.json()
        choices = data.get("choices")
        if not choices or not isinstance(choices, list):
            raise Exception(f"[{mdl}] 响应缺少 choices 字段: {str(data)[:200]}")
        message = choices[0].get("message") if len(choices) > 0 else None
        if not message or not isinstance(message, dict):
            raise Exception(f"[{mdl}] 响应 choices[0].message 无效: {str(choices[0])[:200]}")
        content = message.get("content")
        if not content:
            raise Exception(f"[{mdl}] 响应 content 为空")
        return content


# ──────────────────── 三个 Agent ────────────────────

async def resume_diagnosis_agent(
    resume_text: str,
    *,
    api_key: str = "",
    api_base: str = "",
    model: str = "",
) -> str:
    """简历诊断Agent：分析简历并输出优化版"""
    from prompts.resume_prompts import RESUME_DIAGNOSIS_PROMPT
    return await chat(
        RESUME_DIAGNOSIS_PROMPT, resume_text,
        temperature=0.3, max_tokens=4096,
        api_key=api_key, api_base=api_base, model=model,
    )


async def interview_question_agent(
    jd_text: str,
    resume_text: str,
    question_count: int,
    *,
    api_key: str = "",
    api_base: str = "",
    model: str = "",
) -> str:
    """面试出题Agent：根据JD和简历生成面试题目"""
    from prompts.interview_prompts import QUESTION_GENERATOR_PROMPT
    user_msg = f"## 岗位 JD\n{jd_text}\n\n## 候选人简历\n{resume_text}\n\n## 要求题量\n{question_count} 道"
    return await chat(
        QUESTION_GENERATOR_PROMPT, user_msg,
        temperature=0.8, max_tokens=4096,
        api_key=api_key, api_base=api_base, model=model,
    )


async def interview_grading_agent(
    questions: str,
    answers: str,
    jd_text: str,
    *,
    api_key: str = "",
    api_base: str = "",
    model: str = "",
) -> str:
    """面试评分Agent：逐题打分并给出反馈"""
    from prompts.interview_prompts import GRADING_PROMPT
    user_msg = f"## 岗位 JD\n{jd_text}\n\n## 面试题目与回答\n{questions}\n\n## 候选人回答\n{answers}"
    return await chat(
        GRADING_PROMPT, user_msg,
        temperature=0.3, max_tokens=4096,
        api_key=api_key, api_base=api_base, model=model,
    )
