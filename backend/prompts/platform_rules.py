"""Detailed prompt instructions for each platform. These are the narrative
instructions injected into the system prompt to guide the AI's output."""

import json
from pathlib import Path

CONFIG_DIR = Path(__file__).parent.parent / "config"


def get_platform_instruction(platform_id: str) -> str:
    platforms = json.loads((CONFIG_DIR / "platforms.json").read_text(encoding="utf-8"))
    for p in platforms:
        if p["id"] == platform_id:
            instruction = p["prompt_instruction"]
            return instruction.format(
                char_min=p["char_min"],
                char_max=p["char_max"],
            )
    return ""


def get_platform_char_limits(platform_id: str) -> tuple[int, int]:
    platforms = json.loads((CONFIG_DIR / "platforms.json").read_text(encoding="utf-8"))
    for p in platforms:
        if p["id"] == platform_id:
            return p["char_min"], p["char_max"]
    return 100, 2000


def get_platform_emoji_rule(platform_id: str) -> str:
    platforms = json.loads((CONFIG_DIR / "platforms.json").read_text(encoding="utf-8"))
    for p in platforms:
        if p["id"] == platform_id:
            return p.get("emoji_rule", "")
    return ""
