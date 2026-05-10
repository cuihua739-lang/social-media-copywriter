"""Post-processes LLM responses: JSON parsing, hashtag extraction, content cleanup."""

import json
import re


def clean_json_response(text: str) -> str:
    """Extract JSON from potentially malformed LLM output."""
    text = text.strip()

    # Try to find JSON between code fences
    fence_match = re.search(r"```(?:json)?\s*\n?(.*?)\n?```", text, re.DOTALL)
    if fence_match:
        text = fence_match.group(1).strip()

    # Try to find first { and last }
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1 and end > start:
        text = text[start:end + 1]

    return text


def parse_variant(text: str, index: int) -> dict | None:
    """Parse a single variant from LLM text. Returns dict or None on failure."""
    try:
        text = clean_json_response(text)
        data = json.loads(text)
        content = data.get("content", "").strip()
        hashtags = data.get("hashtags", [])
        title_hint = data.get("title_hint", "")

        if isinstance(hashtags, str):
            hashtags = [t.strip() for t in hashtags.replace("#", "").split() if t.strip()]
        hashtags = [f"#{t}" if not t.startswith("#") else t for t in hashtags[:10]]

        if not content:
            return None

        return {
            "content": content,
            "hashtags": hashtags,
            "title_hint": title_hint,
            "char_count": len(content),
        }
    except (json.JSONDecodeError, KeyError):
        return None


def fallback_extract(text: str, index: int) -> dict | None:
    """Fallback: treat raw text as content if JSON parsing fails."""
    text = text.strip()
    # Remove code fences
    text = re.sub(r"```(?:json)?\s*", "", text)
    text = text.strip()

    if not text or len(text) < 10:
        return None

    # Try to extract hashtags from end of content
    hashtags = []
    hash_pattern = re.findall(r"#[\w一-鿿]+", text)
    if hash_pattern:
        hashtags = hash_pattern[:10]
        # Remove hashtag line from content
        text = re.sub(r"\n*\s*(?:#[\w一-鿿]+\s*)+$", "", text).strip()

    return {
        "content": text,
        "hashtags": hashtags,
        "title_hint": "",
        "char_count": len(text),
    }
