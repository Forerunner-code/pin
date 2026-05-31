"""模拟面试相关 API"""

import json
import re
from fastapi import APIRouter, UploadFile, File, HTTPException
from services.llm import interview_question_agent, interview_grading_agent, ConfigError
from services.resume_parser import parse_resume
import config

router = APIRouter(prefix="/api/interview", tags=["interview"])


@router.post("/generate-questions")
async def generate_questions(data: dict):
    """根据 JD 和简历生成面试题"""
    jd_text = data.get("jd_text", "").strip()
    resume_text = data.get("resume_text", "").strip()
    try:
        count = int(data.get("count", 5))
    except (ValueError, TypeError):
        raise HTTPException(400, "题量必须是整数")
    if count < 1 or count > 20:
        raise HTTPException(400, "题量应在 1-20 之间")

    if not jd_text:
        raise HTTPException(400, "岗位 JD 不能为空")

    model_settings = data.get("model_settings", {}) or {}

    try:
        raw = await interview_question_agent(
            jd_text, resume_text, count,
            api_key=model_settings.get("api_key", ""),
            api_base=model_settings.get("api_base", ""),
            model=model_settings.get("model", ""),
        )
        questions = _parse_questions_json(raw)
    except ConfigError as e:
        raise HTTPException(503, str(e))
    except Exception as e:
        raise HTTPException(500, f"AI 出题失败: {str(e)}")

    return {"questions": questions, "count": len(questions)}


@router.post("/upload-jd")
async def upload_jd(file: UploadFile = File(...)):
    """上传 JD 文件（PDF/Word），返回解析文本"""
    if file.size and file.size > config.MAX_UPLOAD_SIZE:
        raise HTTPException(400, "文件过大")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(400, "文件为空")

    try:
        text = await parse_resume(file_bytes, file.filename or "jd.pdf")
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception:
        raise HTTPException(500, "文件解析失败")

    return {"filename": file.filename, "content": text}


@router.post("/grade")
async def grade_answers(data: dict):
    """对面试回答进行评分"""
    questions = data.get("questions", [])  # list of {index, type, question, inspect_point}
    answers = data.get("answers", [])       # list of {index, answer}
    jd_text = data.get("jd_text", "")

    if not questions or not answers:
        raise HTTPException(400, "题目或回答为空")

    # 拼接题面与回答
    qa_text_parts = []
    for q, a in zip(questions, answers):
        qa_text_parts.append(
            f"**第{q.get('index', '?')}题**（{q.get('type', '')}）\n"
            f"题目：{q.get('question', '')}\n"
            f"考察点：{q.get('inspect_point', '')}\n"
            f"候选人回答：{a.get('answer', '')}\n"
        )
    qa_text = "\n---\n".join(qa_text_parts)

    model_settings = data.get("model_settings", {}) or {}

    try:
        result = await interview_grading_agent(
            questions=qa_text,
            answers="",  # 已拼在 questions 参数中
            jd_text=jd_text,
            api_key=model_settings.get("api_key", ""),
            api_base=model_settings.get("api_base", ""),
            model=model_settings.get("model", ""),
        )
    except ConfigError as e:
        raise HTTPException(503, str(e))
    except Exception as e:
        raise HTTPException(500, f"AI 评分失败: {str(e)}")

    return {"grading": result}


def _parse_questions_json(raw: str) -> list[dict]:
    """从 LLM 返回文本中提取 JSON 数组"""
    # 尝试直接解析
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        pass

    # 尝试提取 ```json ... ``` 块
    m = re.search(r"```(?:json)?\s*([\s\S]*?)```", raw)
    if m:
        try:
            return json.loads(m.group(1))
        except json.JSONDecodeError:
            pass

    # 尝试提取 [ ... ]
    m = re.search(r"\[[\s\S]*?\]", raw)
    if m:
        try:
            return json.loads(m.group())
        except json.JSONDecodeError:
            pass

    raise ValueError("无法解析 AI 生成的题目 JSON")
