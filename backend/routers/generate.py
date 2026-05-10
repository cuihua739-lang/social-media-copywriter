import asyncio
import json
import time
from pathlib import Path
from fastapi import APIRouter, HTTPException
from models.schemas import GenerateRequest, GenerateResponse, VariantResult
from services.llm_client import generate_text
from services.post_processor import parse_variant, fallback_extract
from prompts.builder import build_system_prompt, build_user_message

router = APIRouter()
DATA_FILE = Path(__file__).parent.parent / "data" / "personas.json"

VARIANT_LABELS = ["版本 A", "版本 B", "版本 C", "版本 D", "版本 E"]


def _load_persona(persona_id: str | None) -> dict | None:
    if not persona_id:
        return None
    personas = json.loads(DATA_FILE.read_text(encoding="utf-8"))
    for p in personas:
        if p["id"] == persona_id:
            return p
    return None


@router.post("/generate", response_model=GenerateResponse)
async def generate(req: GenerateRequest):
    persona = _load_persona(req.persona_id)

    system_prompt = build_system_prompt(
        req.platform.value,
        req.content_type.value,
        req.style.value,
        persona_context=persona,
    )
    user_message = build_user_message(
        req.topic,
        req.tone_level,
        req.length_level,
        req.emoji_level.value,
        req.num_variants,
    )

    async def generate_one(index: int) -> dict | None:
        try:
            text = await generate_text(
                system_prompt=system_prompt,
                user_message=user_message,
                temperature=0.85 + (index * 0.05),
            )
            result = parse_variant(text, index)
            if result is None:
                result = fallback_extract(text, index)
            return result
        except Exception:
            return None

    tasks = [generate_one(i) for i in range(req.num_variants)]
    results = await asyncio.gather(*tasks)

    variants = []
    for i, result in enumerate(results):
        if result is None:
            continue
        variants.append(VariantResult(
            index=i,
            label=VARIANT_LABELS[i] if i < len(VARIANT_LABELS) else f"版本 {i + 1}",
            content=result["content"],
            hashtags=result.get("hashtags", []),
            title_hint=result.get("title_hint", ""),
            char_count=result.get("char_count", 0),
            metadata={
                "platform": req.platform.value,
                "content_type": req.content_type.value,
                "style": req.style.value,
                "persona_id": req.persona_id,
                "generated_at": int(time.time()),
            },
        ))

    if not variants:
        raise HTTPException(
            status_code=500,
            detail={"error": "generation_failed", "message": "AI 服务暂时不可用，请稍后重试"},
        )

    return GenerateResponse(variants=variants)
