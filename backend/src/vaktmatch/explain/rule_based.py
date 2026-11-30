from ..rules import ControlStatus
from .base import Explanation
from .demoflow import compare_explanation

_SUMMARIES = {
    ControlStatus.PASSED: "Kandidaten oppfyller scenarioreglene i dette datagrunnlaget.",
    ControlStatus.RULE_VIOLATION: "Minst én scenarioregel er brutt.",
    ControlStatus.UNRESOLVED: "Nødvendige opplysninger mangler, så kontrollen er ikke fullført.",
}

MSG_NO_KEY = (
    "KI-forklaring er ikke tilgjengelig fordi ingen språkmodell er satt opp. "
    "Standardforklaringen vises."
)


class RuleBasedExplainer:
    """Standardforklaringer uten språkmodell (SCRUM-40). Brukes når KI ikke er satt opp."""

    name = "regelbasert"

    def explain(self, status: ControlStatus) -> Explanation:
        return Explanation(source=self.name, summary=_SUMMARIES[status])

    def explain_difference(self, alternative, reference, criteria, session_id, known_ids):
        return "standard", MSG_NO_KEY, compare_explanation(alternative, reference, criteria)
