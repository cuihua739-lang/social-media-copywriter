import json
from pathlib import Path
from fastapi import APIRouter, HTTPException

router = APIRouter()
CONFIG_DIR = Path(__file__).parent.parent / "config"


def _load_json(name: str) -> list[dict]:
    filepath = CONFIG_DIR / f"{name}.json"
    if not filepath.exists():
        raise HTTPException(status_code=404, detail=f"配置 {name} 不存在")
    return json.loads(filepath.read_text(encoding="utf-8"))


@router.get("/config")
async def get_all_config():
    return {
        "platforms": _load_json("platforms"),
        "content_types": _load_json("content_types"),
        "styles": _load_json("styles"),
        "video_tools": _load_json("video_tools"),
        "video_styles": _load_json("video_styles"),
        "emoji_levels": [
            {"value": "none", "label": "无 Emoji"},
            {"value": "moderate", "label": "适中"},
            {"value": "rich", "label": "丰富"},
        ],
        "tone_range": [
            {"value": 1, "label": "非常正式"},
            {"value": 2, "label": "比较正式"},
            {"value": 3, "label": "适中"},
            {"value": 4, "label": "比较随性"},
            {"value": 5, "label": "非常随性"},
        ],
        "length_range": [
            {"value": 1, "label": "非常精简"},
            {"value": 2, "label": "比较精简"},
            {"value": 3, "label": "适中"},
            {"value": 4, "label": "比较详尽"},
            {"value": 5, "label": "非常详尽"},
        ],
        "variant_range": [1, 2, 3, 4, 5],
    }


@router.get("/config/{config_type}")
async def get_config_by_type(config_type: str):
    valid = {"platforms", "content_types", "styles", "video_tools", "video_styles"}
    if config_type not in valid:
        raise HTTPException(status_code=400, detail=f"无效配置类型，可选: {valid}")
    return _load_json(config_type)
