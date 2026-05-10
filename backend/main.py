from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

app = FastAPI(
    title="自媒体文案生成工具",
    description="一键生成多平台适配的中文自媒体文案",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
async def health_check():
    return {"status": "ok", "version": "1.0.0"}


from routers.config import router as config_router
from routers.generate import router as generate_router
from routers.persona import router as persona_router
from routers.video import router as video_router

app.include_router(config_router, prefix="/api")
app.include_router(generate_router, prefix="/api")
app.include_router(persona_router, prefix="/api")
app.include_router(video_router, prefix="/api")

# Serve frontend static files
FRONTEND_DIR = Path(__file__).parent.parent / "frontend"
if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
