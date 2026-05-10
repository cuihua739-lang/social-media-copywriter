"""Assembles the system + user prompts by layering: role → platform rules →
content type structure → style guidance → format constraints."""

import json
from pathlib import Path

from .platform_rules import get_platform_instruction
from .examples import get_example

CONFIG_DIR = Path(__file__).parent.parent / "config"


def _get_item(items: list[dict], item_id: str) -> dict:
    for item in items:
        if item["id"] == item_id:
            return item
    return {}


def build_system_prompt(
    platform_id: str,
    content_type_id: str,
    style_id: str,
    persona_context: dict | None = None,
) -> str:
    platforms = json.loads((CONFIG_DIR / "platforms.json").read_text(encoding="utf-8"))
    content_types = json.loads((CONFIG_DIR / "content_types.json").read_text(encoding="utf-8"))
    styles = json.loads((CONFIG_DIR / "styles.json").read_text(encoding="utf-8"))

    platform = _get_item(platforms, platform_id)
    content_type = _get_item(content_types, content_type_id)
    style = _get_item(styles, style_id)

    platform_name = platform.get("name", platform_id)
    type_name = content_type.get("name", content_type_id)
    style_name = style.get("name", style_id)

    layers = []

    # Layer 0: Role definition
    layers.append("""你是一位资深的中文自媒体内容创作者，精通微信公众号、小红书、抖音、微博、B站、知乎、今日头条等主流平台的内容创作。

你深刻理解每个平台的用户群体、内容调性、推荐算法偏好和互动文化。你的任务是根据用户提供的主题和要求，生成高质量、高互动率的平台适配文案。

核心创作原则：
- 首先理解平台特性：不同平台的用户阅读习惯和期待完全不同
- 其次把握内容目标：种草要有感染力、干货要有实操性、故事要有共鸣
- 始终保持"用户视角"：读者为什么要看？看了能得到什么价值？
- 追求真实感：即使是商业推广，也要有真实的使用体验和情感投入
""")

    # Layer 0.5: Persona context (injected when persona is selected)
    if persona_context:
        name = persona_context.get("name", "")
        role_desc = persona_context.get("role_description", "")
        speaking = persona_context.get("speaking_style", "")
        tone = persona_context.get("tone", "")
        audience = persona_context.get("target_audience", "")
        platforms = "、".join(persona_context.get("platform_preferences", []))
        sample = persona_context.get("sample_text", "")

        layers.append(f"""=== 创作者人设 ===

你现在要以「{name}」的身份和口吻进行创作。

- 角色定位：{role_desc}
- 说话风格：{speaking}
- 语气语调：{tone}
- 目标受众：{audience}
- 偏好平台：{platforms}

创作要求：
- 所有内容必须完全贴合以上人设的视角、语气和表达习惯
- 使用人设惯用的称呼方式、语气词和表达风格
- 从人设的专业领域和经验出发进行内容创作
- 保持人设一贯的语言特色和思维方式

人设参考文案示例：
---
{sample}
---
""")

    # Layer 1: Platform rules
    platform_instruction = get_platform_instruction(platform_id)
    layers.append(f"=== 平台规范：{platform_name} ===\n\n{platform_instruction}")

    # Layer 2: Content type structure
    opening = content_type.get("opening_strategy", "")
    body = content_type.get("body_structure", "")
    closing = content_type.get("closing_strategy", "")
    key_elems = "、".join(content_type.get("key_elements", [])) if isinstance(content_type.get("key_elements"), list) else content_type.get("key_elements", "")
    pitfalls = content_type.get("common_pitfalls", "")

    layers.append(f"""=== 内容类型：{type_name} ===

创作框架：
- 开头方式：{opening}
- 主体结构：{body}
- 结尾方式：{closing}
- 关键要素：{key_elems}
- 注意事项：{pitfalls}
""")

    # Layer 3: Style guidance
    lang_feat = style.get("language_features", "")
    sent_pref = style.get("sentence_preferences", "")
    vocab = style.get("vocabulary_suggestions", "")
    reader_rel = style.get("reader_relationship", "")
    example = style.get("style_example", "")

    layers.append(f"""=== 写作风格：{style_name} ===

- 语言特点：{lang_feat}
- 句式偏好：{sent_pref}
- 用词建议：{vocab}
- 与读者关系：{reader_rel}
- 风格参考：{example}
""")

    # Layer 4: Output format constraints
    layers.append("""=== 输出格式（严格遵守）===

你必须严格按照以下 JSON 格式返回，不要输出任何其他文字，不要用 markdown 代码块包裹：

{"content": "生成的文案正文（纯文本，不要包含 markdown 标记）", "hashtags": ["标签1", "标签2", "标签3", "标签4", "标签5"], "title_hint": "建议标题或封面文案（10-25字）"}

重要提醒：
- content 字段中的文案是唯一最重要的输出，请认真创作
- hashtags 数组要有 3-8 个具体、精准的话题标签（微信公众号和知乎除外，这两个平台 hashtags 可为空数组）
- title_hint 是一个吸引人的标题建议，10-25 字
- 整个响应必须是可被 JSON.parse 解析的合法 JSON
""")

    # Optional: Few-shot example
    example_text = get_example(platform_id, content_type_id, style_id)
    if example_text:
        layers.append(f"=== 参考示例 ===\n\n{example_text}")

    return "\n\n".join(layers)


def build_user_message(
    topic: str,
    tone_level: int,
    length_level: int,
    emoji_level: str,
    num_variants: int,
) -> str:
    tone_map = {1: "非常正式", 2: "比较正式", 3: "适中", 4: "比较随性", 5: "非常随性"}
    length_map = {1: "非常精简", 2: "比较精简", 3: "适中", 4: "比较详尽", 5: "非常详尽"}
    emoji_map = {"none": "不使用任何 Emoji", "moderate": "适度使用 Emoji 点缀", "rich": "大量使用 Emoji 增强表现力"}

    tone_label = tone_map.get(tone_level, "适中")
    length_label = length_map.get(length_level, "适中")
    emoji_label = emoji_map.get(emoji_level, "适度使用 Emoji")

    lines = [
        f"用户主题/关键词：{topic}",
        "",
        "具体要求：",
        f"- 整体语气：{tone_label}（程度：{tone_level}/5）",
        f"- 内容长度：{length_label}（程度：{length_level}/5）",
        f"- Emoji 密度：{emoji_label}",
    ]

    if num_variants > 1:
        lines.append(f"- 请生成 {num_variants} 个不同角度的版本，每个版本都要符合以上要求")

    lines.extend([
        "",
        "现在请开始创作。记住：只输出合法 JSON，不要输出其他内容。"
    ])

    return "\n".join(lines)
