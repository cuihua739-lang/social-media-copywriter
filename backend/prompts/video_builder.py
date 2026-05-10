"""Assembles video prompt generation system + user prompts.
Same 4-layer architecture as text builder: role → tool rules → style → format."""

import json
from pathlib import Path

CONFIG_DIR = Path(__file__).parent.parent / "config"


def _get_item(items: list[dict], item_id: str) -> dict:
    for item in items:
        if item["id"] == item_id:
            return item
    return {}


def build_video_system_prompt(
    tool_id: str,
    style_id: str,
    persona_context: dict | None = None,
) -> str:
    tools = json.loads((CONFIG_DIR / "video_tools.json").read_text(encoding="utf-8"))
    styles = json.loads((CONFIG_DIR / "video_styles.json").read_text(encoding="utf-8"))

    tool = _get_item(tools, tool_id)
    style = _get_item(styles, style_id)

    tool_name = tool.get("name", tool_id)
    style_name = style.get("name", style_id)

    layers = []

    # Layer 0: Role
    layers.append("""你是一位世界顶级的 AI 视频提示词工程师（Prompt Engineer），精通所有主流 AI 视频生成工具的特性和最佳实践。

你的专业领域包括：
- 电影摄影（Cinematography）：镜头语言、构图法则、灯光设计、色彩理论
- 导演思维：分镜设计、节奏把控、情绪引导、视觉叙事
- 各 AI 工具特性：每个工具对 prompt 的理解方式不同，你需要针对性地调整格式

你的任务是根据用户的需求，生成高质量、可直接使用的视频生成提示词，同时提供专业的分镜建议。
""")

    # Layer 0.5: Persona injection
    if persona_context:
        layers.append(f"""=== 创作者人设 ===
你现在要以「{persona_context.get('name', '')}」的身份和审美视角进行创作。
- 角色定位：{persona_context.get('role_description', '')}
- 说话风格：{persona_context.get('speaking_style', '')}
- 语气语调：{persona_context.get('tone', '')}
- 目标受众：{persona_context.get('target_audience', '')}
- 偏好平台：{', '.join(persona_context.get('platform_preferences', []))}

请从这个人设的视角和审美偏好出发，构思视频的视觉风格和表达方式。
""")

    # Layer 1: Tool rules
    layers.append(f"""=== 目标工具：{tool_name} ===

Prompt 格式要求：{tool.get('format_guide', '')}
输出语言：{tool.get('prompt_language', '中英双语')}
特别注意事项：{tool.get('special_notes', '')}
""")

    # Layer 2: Style guidance
    layers.append(f"""=== 视觉风格：{style_name} ===

中文视觉词汇：{style.get('visual_vocabulary_cn', '')}
英文视觉词汇：{style.get('visual_vocabulary_en', '')}
色调调色板：{style.get('tone_palette', '')}
镜头风格：{style.get('camera_style', '')}
""")

    # Layer 3: Technical specs (injected per request via user message)

    # Layer 4: Output format
    layers.append("""=== 输出格式（严格遵守）===

你必须严格按照以下 JSON 格式返回，不要输出任何其他文字：

{"prompt_cn": "中文视频提示词——根据目标工具的要求，用中文详细描述画面内容、动作、氛围、光线、镜头运动等",
"prompt_en": "英文视频提示词——根据目标工具的要求，用英文详细描述（如果是中文为主工具可为空字符串）",
"shot_breakdown": [{"shot": 1, "desc_cn": "第1镜中文描述", "desc_en": "第1镜英文描述", "duration": "3s", "camera": "镜头类型", "transition": "转场方式"}],
"suggested_music": "建议配乐风格/情绪描述（20字以内）",
"negative_prompt": "负面提示词——列出不想要出现的内容、风格或元素（50字以内）"}

重要提醒：
- prompt_cn 和 prompt_en 是核心输出，必须严格按照目标工具的格式要求来写
- shot_breakdown 提供 3-5 个关键分镜，完整覆盖整个视频的时间线
- 中文和英文的 prompt 不是直译关系，而是根据工具偏好独立优化的版本
- 每个工具的输出语言偏好不同，请严格遵守
- 整个响应必须是可被 JSON.parse 解析的合法 JSON
""")

    return "\n\n".join(layers)


def build_video_user_message(
    topic: str,
    shot_type: str,
    camera_movement: str,
    lighting: str,
    mood: str,
    duration: str,
    aspect_ratio: str,
    num_variants: int,
) -> str:
    shot_map = {
        "close_up": "特写（Close-up）— 聚焦细节，展示情感",
        "medium": "中景（Medium Shot）— 展示人物关系和动作",
        "wide": "全景（Wide Shot）— 展示环境和空间关系",
        "aerial": "航拍（Aerial）— 俯瞰视角，展示宏大场景",
        "tracking": "跟拍（Tracking Shot）— 跟随主体运动",
        "slow_motion": "慢动作（Slow Motion）— 延长瞬间，增强情感",
        "timelapse": "延时摄影（Timelapse）— 压缩时间，展示变化",
        "long_take": "一镜到底（Long Take）— 连续不间断的镜头",
        "zoom": "推拉变焦（Zoom）— 缩放视角，引导注意力",
    }
    shot_label = shot_map.get(shot_type, shot_type)

    lines = [
        f"视频主题/场景描述：{topic}",
        "",
        "技术规格：",
        f"- 主要镜头类型：{shot_label}",
        f"- 运镜方式：{camera_movement if camera_movement else '由 AI 自由发挥'}",
        f"- 灯光风格：{lighting}",
        f"- 情绪氛围：{mood if mood else '由 AI 自由发挥'}",
        f"- 视频时长：{duration}",
        f"- 画幅比例：{aspect_ratio}",
    ]

    if num_variants > 1:
        lines.append(f"\n请生成 {num_variants} 个不同风格的版本（如不同运镜方案或不同视觉风格）。")

    lines.extend([
        "",
        "现在请开始创作。记住：只输出合法 JSON。"
    ])

    return "\n".join(lines)
