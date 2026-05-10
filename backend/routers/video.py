import asyncio
import json
import time
from pathlib import Path
from fastapi import APIRouter, HTTPException
from models.schemas import (
    VideoGenerateRequest,
    VideoGenerateResponse,
    VideoVariantResult,
    ShotBreakdown,
)
from services.llm_client import generate_text
from services.post_processor import clean_json_response
from prompts.video_builder import build_video_system_prompt, build_video_user_message

router = APIRouter()
DATA_FILE = Path(__file__).parent.parent / "data" / "personas.json"

VARIANT_LABELS = ["方案 A", "方案 B", "方案 C"]


def _load_persona(persona_id: str | None) -> dict | None:
    if not persona_id:
        return None
    personas = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    for p in personas:
        if p["id"] == persona_id:
            return p
    return None


def _parse_video_response(text: str, index: int) -> dict | None:
    try:
        text = clean_json_response(text)
        data = json.loads(text)
        if not data.get("prompt_cn"):
            return None
        shots = data.get("shot_breakdown", [])
        if isinstance(shots, list):
            shots = [ShotBreakdown(**s) for s in shots if isinstance(s, dict) and "shot" in s]
        return {
            "prompt_cn": data.get("prompt_cn", ""),
            "prompt_en": data.get("prompt_en", ""),
            "shot_breakdown": shots,
            "suggested_music": data.get("suggested_music", ""),
            "negative_prompt": data.get("negative_prompt", ""),
        }
    except (json.JSONDecodeError, KeyError):
        return None


@router.post("/video/generate", response_model=VideoGenerateResponse)
async def generate_video(req: VideoGenerateRequest):
    persona = _load_persona(req.persona_id)

    system_prompt = build_video_system_prompt(
        req.tool.value,
        req.style.value,
        persona_context=persona,
    )
    user_message = build_video_user_message(
        req.topic,
        req.shot_type.value,
        req.camera_movement,
        req.lighting,
        req.mood,
        req.duration,
        req.aspect_ratio,
        req.num_variants,
    )

    async def generate_one(index: int) -> dict | None:
        try:
            text = await generate_text(
                system_prompt=system_prompt,
                user_message=user_message,
                temperature=0.85 + (index * 0.05),
                max_tokens=4096,
            )
            return _parse_video_response(text, index)
        except Exception:
            return None

    tasks = [generate_one(i) for i in range(req.num_variants)]
    results = await asyncio.gather(*tasks)

    variants = []
    for i, result in enumerate(results):
        if result is None:
            continue
        variants.append(VideoVariantResult(
            index=i,
            label=VARIANT_LABELS[i] if i < len(VARIANT_LABELS) else f"方案 {i + 1}",
            prompt_cn=result["prompt_cn"],
            prompt_en=result.get("prompt_en", ""),
            shot_breakdown=result.get("shot_breakdown", []),
            suggested_music=result.get("suggested_music", ""),
            negative_prompt=result.get("negative_prompt", ""),
            metadata={
                "tool": req.tool.value,
                "style": req.style.value,
                "generated_at": int(time.time()),
            },
        ))

    if not variants:
        raise HTTPException(
            status_code=500,
            detail={"error": "generation_failed", "message": "AI 服务暂时不可用，请稍后重试"},
        )

    return VideoGenerateResponse(variants=variants)
