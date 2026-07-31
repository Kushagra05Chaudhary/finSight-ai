"""OpenAI-compatible financial advisor client."""

import json
from typing import Dict
from urllib import error, request

from django.conf import settings


class AdvisorConfigurationError(Exception):
    """Raised when AI settings are missing or disabled."""


class AdvisorServiceUnavailableError(Exception):
    """Raised when upstream provider fails or times out."""


def _is_enabled() -> bool:
    return bool(getattr(settings, "AI_ENABLED", False))


def _base_url() -> str:
    base = (getattr(settings, "OPENAI_BASE_URL", "") or "").rstrip("/")
    return base or "https://api.openai.com/v1"


def _api_key() -> str:
    return (getattr(settings, "OPENAI_API_KEY", "") or "").strip()


def _model() -> str:
    return (getattr(settings, "OPENAI_MODEL", "") or "").strip() or "gpt-4o-mini"


def _build_prompt_payload(question: str, context: Dict) -> Dict:
    system_message = (
        "You are FinSight AI, an educational financial assistant. "
        "Use only the supplied aggregate context and user question. "
        "Do not provide guaranteed returns, personalized investment guarantees, "
        "or legal/tax/professional advice. "
        "Give practical, concise, informational guidance and include a short disclaimer."
    )
    user_message = {
        "question": question,
        "financial_context": context,
    }

    return {
        "model": _model(),
        "messages": [
            {"role": "system", "content": system_message},
            {"role": "user", "content": json.dumps(user_message)},
        ],
        "temperature": 0.2,
    }


def request_advice(question: str, context: Dict) -> str:
    """Fetch an AI answer from an OpenAI-compatible chat completion endpoint."""
    if not _is_enabled():
        raise AdvisorConfigurationError("AI advisor is disabled by configuration.")

    api_key = _api_key()
    if not api_key:
        raise AdvisorConfigurationError("AI advisor is not configured. Please set OPENAI_API_KEY.")

    url = f"{_base_url()}/chat/completions"
    payload = _build_prompt_payload(question=question, context=context)

    req = request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with request.urlopen(req, timeout=20) as resp:
            body = resp.read().decode("utf-8")
            data = json.loads(body)
    except error.HTTPError as exc:
        raise AdvisorServiceUnavailableError("AI service returned an upstream error.") from exc
    except error.URLError as exc:
        raise AdvisorServiceUnavailableError("AI service is unreachable or timed out.") from exc
    except TimeoutError as exc:
        raise AdvisorServiceUnavailableError("AI service timed out.") from exc
    except json.JSONDecodeError as exc:
        raise AdvisorServiceUnavailableError("AI service response was invalid.") from exc

    choices = data.get("choices") or []
    if not choices:
        raise AdvisorServiceUnavailableError("AI service returned an empty response.")

    message = choices[0].get("message") or {}
    content = (message.get("content") or "").strip()
    if not content:
        raise AdvisorServiceUnavailableError("AI service returned an empty answer.")

    return content
