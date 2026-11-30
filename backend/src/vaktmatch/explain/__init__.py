"""Forklaringer av kontrollresultater i fast svarformat.

Forklaringen leser bare ferdige kontrollresultater og kan aldri endre status,
rangering eller lederens valg. Regelbasert forklaring er standard og brukes
også når en språkmodell mangler nøkkel, bruker for lang tid eller svarer i strid
med kontrollresultatet.
"""

from .base import Explainer, Explanation
from .factory import get_explainer
from .llm import ClaudeExplainer
from .rule_based import RuleBasedExplainer

__all__ = ["ClaudeExplainer", "Explainer", "Explanation", "RuleBasedExplainer", "get_explainer"]
