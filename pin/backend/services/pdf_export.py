"""将优化后的简历导出为 PDF"""

import io
import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor

# ─── 中文字体注册 ───
# Windows 自带字体路径
_FONT_PATHS = [
    "C:/Windows/Fonts/msyh.ttc",    # 微软雅黑
    "C:/Windows/Fonts/simhei.ttf",  # 黑体
    "C:/Windows/Fonts/simsun.ttc",  # 宋体
]
_font_name = None
for fp in _FONT_PATHS:
    try:
        if os.path.exists(fp):
            pdfmetrics.registerFont(TTFont("CJK", fp))
            _font_name = "CJK"
            break
    except Exception:
        continue

if _font_name is None:
    _font_name = "Helvetica"  # fallback，中文会乱码但不会崩溃


def generate_resume_pdf(markdown_text: str) -> bytes:
    """把 Markdown 风格的简历文本转成 PDF 字节流"""
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=50,
        rightMargin=50,
        topMargin=40,
        bottomMargin=40,
    )

    styles = getSampleStyleSheet()

    # 自定义样式
    title_style = ParagraphStyle(
        "CNTitle", parent=styles["Heading1"],
        fontName=_font_name, fontSize=20, leading=28,
        alignment=TA_CENTER, spaceAfter=6,
        textColor=HexColor("#1a1a2e"),
    )
    subtitle_style = ParagraphStyle(
        "CNSubtitle", parent=styles["Normal"],
        fontName=_font_name, fontSize=10, leading=14,
        alignment=TA_CENTER, spaceAfter=12,
        textColor=HexColor("#555555"),
    )
    heading_style = ParagraphStyle(
        "CNHeading", parent=styles["Heading2"],
        fontName=_font_name, fontSize=14, leading=20,
        spaceBefore=14, spaceAfter=4,
        textColor=HexColor("#16213e"),
    )
    body_style = ParagraphStyle(
        "CNBody", parent=styles["Normal"],
        fontName=_font_name, fontSize=10, leading=16,
        spaceAfter=2,
        textColor=HexColor("#333333"),
    )
    bullet_style = ParagraphStyle(
        "CNBullet", parent=body_style,
        leftIndent=20, bulletIndent=10,
        spaceBefore=1, spaceAfter=1,
    )

    story = []
    lines = markdown_text.strip().split("\n")

    for line in lines:
        stripped = line.strip()
        if not stripped:
            story.append(Spacer(1, 6))
            continue

        # 跳过 AI 生成的标题行（【🔍 简历诊断报告】、【✨ 优化版简历】等）
        _skip_headers = {"【🔍 简历诊断报告】", "【✨ 优化版简历】", "【📋 原始简历】"}
        if stripped in _skip_headers:
            continue

        # 分隔线
        if set(stripped) <= {"━", "─", "—", "-", "=", " "} and len(stripped) >= 6:
            story.append(HRFlowable(width="100%", thickness=0.5, color=HexColor("#cccccc")))
            story.append(Spacer(1, 4))
            continue

        # 章节标题
        if stripped.startswith("##") or stripped.startswith("###"):
            clean = stripped.lstrip("#").strip()
            story.append(Paragraph(clean, heading_style))
            continue

        # 列表项
        if stripped.startswith("- ") or stripped.startswith("* "):
            clean = stripped[2:].strip()
            story.append(Paragraph(f"• {clean}", bullet_style))
            continue

        # 普通正文
        # 转义 HTML 特殊字符
        safe = stripped.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        story.append(Paragraph(safe, body_style))

    doc.build(story)
    pdf_bytes = buf.getvalue()
    buf.close()
    return pdf_bytes
