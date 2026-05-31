"""简历相关 API"""

from fastapi import APIRouter, UploadFile, File, HTTPException
from services.resume_parser import parse_resume
from services.llm import resume_diagnosis_agent, ConfigError
from services.pdf_export import generate_resume_pdf
from fastapi.responses import Response
import config

router = APIRouter(prefix="/api/resume", tags=["resume"])


@router.post("/upload")
async def upload_resume(file: UploadFile = File(...)):
    """上传简历文件，返回解析后的原文"""
    if file.size and file.size > config.MAX_UPLOAD_SIZE:
        raise HTTPException(400, "文件过大，请上传 10MB 以内的文件")

    file_bytes = await file.read()
    if not file_bytes:
        raise HTTPException(400, "文件为空")

    try:
        text = await parse_resume(file_bytes, file.filename or "resume.pdf")
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception:
        raise HTTPException(500, "文件解析失败，请确认是有效的 PDF/Word 文件")

    return {"filename": file.filename, "content": text, "char_count": len(text)}


@router.post("/analyze")
async def analyze_resume(data: dict):
    """AI 诊断简历并输出优化版"""
    content = data.get("content", "").strip()
    if not content:
        raise HTTPException(400, "简历内容为空")
    if len(content) < 100:
        raise HTTPException(400, "简历内容过短（少于100字），请上传完整简历")

    # 用户自定义模型设置（可选）
    model_settings = data.get("model_settings", {}) or {}

    try:
        result = await resume_diagnosis_agent(
            content,
            api_key=model_settings.get("api_key", ""),
            api_base=model_settings.get("api_base", ""),
            model=model_settings.get("model", ""),
        )
    except ConfigError as e:
        raise HTTPException(503, str(e))
    except Exception as e:
        raise HTTPException(500, f"AI 处理失败: {str(e)}")

    return {"analysis": result}


@router.post("/export-pdf")
async def export_pdf(data: dict):
    """导出优化后的简历为 PDF"""
    content = data.get("content", "").strip()
    if not content:
        raise HTTPException(400, "内容为空")

    try:
        pdf_bytes = generate_resume_pdf(content)
    except Exception as e:
        raise HTTPException(500, f"PDF 生成失败: {str(e)}")

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=optimized_resume.pdf"},
    )
