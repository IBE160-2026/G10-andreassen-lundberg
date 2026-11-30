from typing import Literal, Protocol

from pydantic import BaseModel

from ..rules import ControlStatus

Mode = Literal["standard", "ki"]


class Explanation(BaseModel):
    """Kort statusforklaring. Forklaringen av et forslag har fire faste felt (FR-18)."""

    source: str
    summary: str


class Explainer(Protocol):
    name: str

    def explain(self, status: ControlStatus) -> Explanation: ...

    def explain_difference(
        self, alternative, reference, criteria, session_id: str | None, known_ids
    ) -> tuple[Mode, str, dict]:
        """Forklarer forslaget mot øverst rangerte. Returnerer modus, melding og fire felt."""
        ...
