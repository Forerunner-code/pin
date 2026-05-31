"""简历文件解析 —— 支持 PDF / DOCX"""

import io
from pypdf import PdfReader
from docx import Document


async def parse_resume(file_bytes: bytes, filename: str) -> str:
    """根据文件后缀解析简历，返回文本内容"""
    ext = filename.rsplit(".", 1)[-1].lower()

    if ext == "pdf":
        return _parse_pdf(file_bytes)
    elif ext in ("docx", "doc"):
        return _parse_docx(file_bytes)
    else:
        raise ValueError(f"不支持的文件格式: .{ext}，请上传 PDF 或 Word 文件")


def _parse_pdf(file_bytes: bytes) -> str:
    reader = PdfReader(io.BytesIO(file_bytes))
    text_parts = []
    for page in reader.pages:
        t = page.extract_text()
        if t:
            text_parts.append(t)
    result = "\n".join(text_parts).strip()
    if not result:
        raise ValueError("PDF 无法提取文字，可能是扫描件或图片型 PDF")
    return result


def _parse_docx(file_bytes: bytes) -> str:
    doc = Document(io.BytesIO(file_bytes))
    text_parts = [p.text for p in doc.paragraphs if p.text.strip()]
    result = "\n".join(text_parts).strip()
    if not result:
        raise ValueError("Word 文件为空，请检查文件内容")
    return result
