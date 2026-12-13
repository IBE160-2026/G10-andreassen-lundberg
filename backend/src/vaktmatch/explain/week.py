"""Forklar dekning og kontrollgrunnlag fra den beregnede ukeplanen."""

from collections import Counter

from .demoflow import CONTROL_CONTEXT


def week_explanation_facts(state, generated):
    rows = state["coverage"]
    controls = Counter(control["control_status"] for control in state["current_controls"])
    required = sum(row["required"] for row in rows)
    uncovered = sum(row["uncovered"] for row in rows)
    gaps = sum(row["uncovered"] > 0 for row in rows)
    facts = {
        "short_answer": (
            f"Ukeplanen dekker {required - uncovered} av {required} plasser på {len(rows)} vakter."
        ),
        "tradeoff": (
            "Generatoren beholder låste tildelinger og prøver først ansatte med færrest "
            "registrerte uketimer når den fyller framtidige vakter. En ny tildeling må "
            "bestå de fem scenarioreglene."
            if generated
            else "Dekningen sammenligner aktiv bemanning med behovet på hver vakt. "
            "Tildelinger med registrert fravær holdes utenfor opptellingen."
        ),
        "consequences": (
            f"Planen har {uncovered} udekkede plasser fordelt på {gaps} vakter."
            if uncovered
            else "Alle plasser i ukeplanen er dekket i demodataene."
        ),
        "uncertainty": (
            f"{CONTROL_CONTEXT} Grunnlaget er syntetiske vaktdata. "
            "Dekning og regelkontroll vises hver for seg."
        ),
    }
    allowed = {field: [field] for field in facts}
    if generated:
        facts["tie_break"] = "Ved like mange uketimer avgjør den interne ansatt-ID-en rekkefølgen."
        allowed["tradeoff"].append("tie_break")
    if controls:
        facts["controls"] = (
            f"Blant de ansatte som er kontrollert, har {controls['bestatt']} bestått, "
            f"{controls['regelavvik']} har regelavvik og {controls['uavklart']} er uavklart."
        )
        allowed["consequences"].append("controls")
    return facts, allowed
