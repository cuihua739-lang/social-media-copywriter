import os
import asyncio
import anthropic

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")
DEFAULT_MODEL = "deepseek-v4-pro"
MAX_RETRIES = 3
RETRY_BASE_DELAY = 1.0


def get_client() -> anthropic.AsyncAnthropic | None:
    if not ANTHROPIC_API_KEY:
        return None
    return anthropic.AsyncAnthropic(api_key=ANTHROPIC_API_KEY, base_url=os.environ.get("ANTHROPIC_BASE_URL", "https://api.anthropic.com"))


async def generate_text(
    system_prompt: str,
    user_message: str,
    *,
    model: str = DEFAULT_MODEL,
    temperature: float = 0.8,
    max_tokens: int = 4096,
) -> str:
    client = get_client()
    if client is None:
        raise RuntimeError("ANTHROPIC_API_KEY 环境变量未设置")

    last_error = None
    for attempt in range(MAX_RETRIES):
        try:
            response = await client.messages.create(
                model=model,
                max_tokens=max_tokens,
                temperature=temperature,
                system=system_prompt,
                messages=[{"role": "user", "content": user_message}],
            )
            # Find first text block (skip thinking blocks from reasoning models)
            for block in response.content:
                if getattr(block, 'text', None):
                    return block.text
            raise RuntimeError("模型未返回文本内容")
        except anthropic.RateLimitError as e:
            last_error = e
            if attempt < MAX_RETRIES - 1:
                await asyncio.sleep(RETRY_BASE_DELAY * (2**attempt))
        except anthropic.APIError as e:
            last_error = e
            if attempt < MAX_RETRIES - 1:
                await asyncio.sleep(RETRY_BASE_DELAY * (2**attempt))

    raise RuntimeError(f"AI 服务暂时不可用，请稍后重试: {last_error}")
