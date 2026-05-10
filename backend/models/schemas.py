from pydantic import BaseModel, Field, field_validator
from typing import Optional
from enum import Enum


class Platform(str, Enum):
    WECHAT = "wechat"
    XIAOHONGSHU = "xiaohongshu"
    DOUYIN = "douyin"
    WEIBO = "weibo"
    BILIBILI = "bilibili"
    ZHIHU = "zhihu"
    TOUTIAO = "toutiao"


class ContentType(str, Enum):
    RECOMMENDATION = "recommendation"
    KNOWLEDGE = "knowledge"
    STORYTELLING = "storytelling"
    COMMENTARY = "commentary"
    PROMOTION = "promotion"
    VLOG = "vlog"
    COMPARISON = "comparison"
    TUTORIAL = "tutorial"


class Style(str, Enum):
    PROFESSIONAL = "professional"
    HUMOROUS = "humorous"
    WARM = "warm"
    SHARP = "sharp"
    LITERARY = "literary"
    PASSIONATE = "passionate"
    HARDCORE = "hardcore"


class EmojiLevel(str, Enum):
    NONE = "none"
    MODERATE = "moderate"
    RICH = "rich"


class GenerateRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=500, description="主题/关键词")
    platform: Platform
    content_type: ContentType
    style: Style
    tone_level: int = Field(default=3, ge=1, le=5, description="1=非常正式, 5=非常随性")
    length_level: int = Field(default=3, ge=1, le=5, description="1=非常精简, 5=非常详尽")
    emoji_level: EmojiLevel = Field(default=EmojiLevel.MODERATE)
    num_variants: int = Field(default=1, ge=1, le=5, description="生成变体数量")
    persona_id: Optional[str] = Field(default=None, max_length=50)

    @field_validator("topic")
    @classmethod
    def topic_not_empty(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("主题不能为空")
        return stripped


class VariantResult(BaseModel):
    index: int
    label: str
    content: str
    hashtags: list[str]
    title_hint: str = ""
    char_count: int
    metadata: dict = {}


class GenerateResponse(BaseModel):
    variants: list[VariantResult]


class ErrorResponse(BaseModel):
    error: str
    message: str


# ===== Video Generation =====

class VideoTool(str, Enum):
    SORA = "sora"
    RUNWAY = "runway"
    KLING = "kling"
    JIMENG = "jimeng"
    PIKA = "pika"
    VIDU = "vidu"


class VideoStyle(str, Enum):
    CINEMATIC = "cinematic"
    ANIME = "anime"
    REALISTIC = "realistic"
    CYBERPUNK = "cyberpunk"
    CHINESE_INK = "chinese_ink"
    MINIMALIST = "minimalist"
    VINTAGE = "vintage"
    FANTASY = "fantasy"


class ShotType(str, Enum):
    CLOSE_UP = "close_up"
    MEDIUM = "medium"
    WIDE = "wide"
    AERIAL = "aerial"
    TRACKING = "tracking"
    SLOW_MOTION = "slow_motion"
    TIMELAPSE = "timelapse"
    LONG_TAKE = "long_take"
    ZOOM = "zoom"


class VideoGenerateRequest(BaseModel):
    topic: str = Field(..., min_length=1, max_length=500, description="视频主题/场景描述")
    tool: VideoTool
    style: VideoStyle
    shot_type: ShotType = Field(default=ShotType.MEDIUM)
    camera_movement: str = Field(default="", max_length=100, description="运镜方式，如推拉摇移跟")
    lighting: str = Field(default="natural", max_length=100, description="灯光风格")
    mood: str = Field(default="", max_length=100, description="情绪氛围")
    duration: str = Field(default="10s", max_length=20, description="时长")
    aspect_ratio: str = Field(default="16:9", max_length=10, description="画幅比例")
    num_variants: int = Field(default=1, ge=1, le=3, description="生成变体数量")
    persona_id: Optional[str] = Field(default=None, max_length=50)

    @field_validator("topic")
    @classmethod
    def topic_not_empty(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("主题不能为空")
        return stripped


class ShotBreakdown(BaseModel):
    shot: int
    desc_cn: str
    desc_en: str = ""
    duration: str = "3s"
    camera: str = ""
    transition: str = "cut"


class VideoVariantResult(BaseModel):
    index: int
    label: str
    prompt_cn: str
    prompt_en: str = ""
    shot_breakdown: list[ShotBreakdown] = []
    suggested_music: str = ""
    negative_prompt: str = ""
    metadata: dict = {}


class VideoGenerateResponse(BaseModel):
    variants: list[VideoVariantResult]


# ===== Persona =====

class PersonaBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=30, description="人设名称")
    avatar_emoji: str = Field(default="👤", max_length=5)
    role_description: str = Field(..., min_length=1, max_length=500, description="角色定位描述")
    speaking_style: str = Field(default="", max_length=300, description="说话风格")
    tone: str = Field(default="", max_length=100, description="语气语调")
    target_audience: str = Field(default="", max_length=200, description="目标受众")
    platform_preferences: list[str] = Field(default=[], description="偏好平台")
    sample_text: str = Field(default="", max_length=1000, description="示例文案")


class PersonaCreate(PersonaBase):
    pass


class PersonaUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1, max_length=30)
    avatar_emoji: Optional[str] = Field(default=None, max_length=5)
    role_description: Optional[str] = Field(default=None, min_length=1, max_length=500)
    speaking_style: Optional[str] = Field(default=None, max_length=300)
    tone: Optional[str] = Field(default=None, max_length=100)
    target_audience: Optional[str] = Field(default=None, max_length=200)
    platform_preferences: Optional[list[str]] = None
    sample_text: Optional[str] = Field(default=None, max_length=1000)


class Persona(PersonaBase):
    id: str
    created_at: str = ""
    updated_at: str = ""
