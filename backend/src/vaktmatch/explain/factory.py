import logging

import anthropic

from ..config import Settings
from .base import Explainer
from .llm import ClaudeExplainer
from .rule_based import RuleBasedExplainer

logger = logging.getLogger(__name__)


def get_explainer(settings: Settings, client=None) -> Explainer:
    """Velger forklaringstjeneste. Uten «anthropic» og nøkkel brukes regelbasert forklaring."""
    key = settings.llm_api_key.get_secret_value() if settings.llm_api_key else ""
    if not settings.llm_provider or not key:
        return RuleBasedExplainer()
    if settings.llm_provider.lower() != "anthropic":
        logger.warning(
            "Ukjent språkmodell %r; bruker regelbasert forklaring", settings.llm_provider
        )
        return RuleBasedExplainer()
    # Ingen nye forsøk: tidsgrensen gjelder hele kallet, ikke hvert forsøk.
    client = client or anthropic.Anthropic(
        api_key=key, timeout=settings.llm_timeout_seconds, max_retries=0
    )
    return ClaudeExplainer(
        client,
        settings.llm_model,
        settings.llm_timeout_seconds,
        settings.llm_max_calls_per_session,
    )
