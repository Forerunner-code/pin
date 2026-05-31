"""Agent聘 —— 基于 LLM Agent 的简历优化与模拟面试系统"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import resume, interview, config
import config as cfg

app = FastAPI(
    title="Agent聘 API",
    description="简历优化 + AI 模拟面试",
    version="1.0.0",
)

# CORS 允许前端跨域
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(config.router)
app.include_router(resume.router)
app.include_router(interview.router)


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "service": "Agent聘",
        "model_configured": cfg.is_configured(),
    }
