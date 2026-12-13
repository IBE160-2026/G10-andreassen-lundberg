"""Standardtekster fra ferdige fakta. Funksjonene endrer aldri kontroll eller rang."""

from collections import Counter
from decimal import Decimal

from ..rules.engine import RULE_SET

CONTROL_CONTEXT = f"Kontrollen bruker «{RULE_SET}»."
HISTORY_CONTEXT = (
    "Historikken gir kontekst. Regelkontrollen vurderer om forslaget kan gjennomføres."
)
PARTIAL_RANKING = "Rangeringen gjelder bare de undersøkte forslagene. Bedre forslag kan finnes."

RULE_NAMES = {
    "R1": "kompetanse",
    "R2": "tilgjengelighet",
    "R3": "overlapp og øvrig arbeid",
    "R4": "hviletid",
    "R5": "uketimer",
}


def name_cost_messages(value, names):
    prefix = "Timesats mangler for "
    if not names or not value["missing"]:
        return value

    def readable(text):
        if text.startswith(prefix) and text.endswith("."):
            person = text[len(prefix) : -1]
            return f"{prefix}{names.get(person, person)}."
        return text

    return {
        **value,
        "missing": [readable(text) for text in value["missing"]],
        **{
            key: [
                {**item, "missing": [readable(text) for text in item["missing"]]}
                for item in value[key]
            ]
            for key in ("assignments", "reference_assignments")
        },
    }


def sorting_values(alternative):
    p1, p2 = alternative["p1"], alternative["p2"]
    hours = "uavklart timetall" if p1 is None else f"{p1} uketimer"
    share = (
        "uavklart andel av avtalte timer"
        if p2 is None
        else f"{Decimal(str(p2)) * 100:.1f} % av avtalte timer".replace(".", ",")
    )
    return f"P1: {hours}; P2: {share}"


def standard_explanation(alternative, names=None):
    names = names or {}
    candidate = alternative["candidate_id"]
    consequences = alternative["consequences"]
    main = next(c for c in consequences if c["employee_id"] == candidate)
    cost = name_cost_messages(alternative["cost"], names)
    affected_findings = [
        f"{names.get(person['employee_id'], person['employee_id'])}: "
        + ", ".join(
            f"{rule['rule']} ({rule['status']})"
            for rule in person["rules"]
            if rule["status"] != "bestatt"
        )
        for person in consequences
        if person["control_status"] != "bestatt"
    ]
    missing = " ".join(
        [m for c in consequences for m in c["missing"]]
        + cost["missing"]
        + alternative["sorting_missing"]
    )
    return {
        "short_answer": f"Forslaget med {names.get(candidate, candidate)} "
        + {
            "bestatt": "oppfyller scenarioreglene.",
            "regelavvik": "har regelavvik.",
            "uavklart": "har uavklart kontrollgrunnlag.",
        }[alternative["control_status"]]
        + (
            " Berørte kontroller: " + "; ".join(affected_findings) + "."
            if affected_findings
            else ""
        ),
        "tradeoff": f"{main['hours_before']} → {main['hours_after']} registrerte uketimer. "
        f"{alternative['moves']} flytting(er). P1/P2 gjelder hovedkandidaten. "
        + (
            f"Syntetisk kostnadsanslag: {cost['total']} NOK; differanse {cost['difference']} NOK."
            if cost["complete"]
            else "Kostnadsanslaget er uavklart."
        ),
        "consequences": "Berørte: "
        + ", ".join(names.get(person, person) for person in alternative["affected_employee_ids"])
        + ". "
        + (
            "Forslaget dekker berørte vakter."
            if alternative["complete"]
            else "Udekket: " + ", ".join(c["shift_id"] for c in alternative["uncovered"])
        )
        + " Vaktlisten er uendret.",
        "uncertainty": f"{CONTROL_CONTEXT} "
        + (
            missing
            or "Reglene er avgrenset til demoscenarioet. Lov og avtaler krever egen kontroll."
        ),
    }


def explain_evaluation(result):
    return {
        **result,
        "alternatives": [
            {**alternative, "explanation": standard_explanation(alternative)}
            for alternative in result["alternatives"]
        ],
    }


def compare_explanation(alternative, reference, criteria, names=None):
    names = names or {}
    explanation = standard_explanation(alternative, names)
    if reference:
        reference_id = reference["candidate_id"]
        reference_name = names.get(reference_id, reference_id)
        priorities = {"P1": "færrest uketimer", "P2": "lavest andel av avtalte timer"}
        order = ", deretter ".join(priorities[criterion] for criterion in criteria)
        explanation["tradeoff"] += (
            f" Prioriteringen er {order} etter foreslått tildeling. "
            "Dette alternativet tilhører øverste likeverdige ranggruppe. "
            "Lik rang betyr lik verdi etter aktive sorteringskriterier. "
            "Kostnad, hvile og flyttinger kan likevel variere."
            if alternative["rank"] == 1
            else f" Øverst etter {' → '.join(criteria)} er {reference_name}. "
            f"Prioriteringen er {order} etter foreslått tildeling. "
            f"{sorting_values(reference)}. "
            f"Undersøkt alternativ: {sorting_values(alternative)}."
        )
    return explanation


def with_search_scope(explanation, search_status):
    if search_status != "avbrutt":
        return explanation
    return {
        **explanation,
        "short_answer": (
            "Søket ble avbrutt. Vurderingen gjelder undersøkte forslag. "
            f"{explanation['short_answer']}"
        ),
        "tradeoff": f"{PARTIAL_RANKING} {explanation['tradeoff']}",
    }


def summary_explanation(result, names=None):
    names = names or {}
    if result["search_status"] == "avbrutt":
        examined = result["combinations_examined"]
        passed = sum(a["selectable"] for a in result["alternatives"])
        return {
            "short_answer": f"Søket ble avbrutt etter {examined} kombinasjoner.",
            "tradeoff": PARTIAL_RANKING,
            "consequences": (
                f"{passed} av de undersøkte forslagene gir full dekning og besto kontrollen."
                if passed
                else "Søket rakk ikke å finne et fullstendig forslag med bestått kontroll."
            ),
            "uncertainty": f"{CONTROL_CONTEXT} {HISTORY_CONTEXT}",
        }
    reference = next((a for a in result["alternatives"] if a["rank"] == 1), None)
    if reference:
        explanation = compare_explanation(reference, reference, result["criteria"], names)
        top_group = [a for a in result["alternatives"] if a["rank"] == 1]
        peers = [
            names.get(person, person)
            for person in dict.fromkeys(a["candidate_id"] for a in top_group)
        ]
        explanation["short_answer"] = (
            f"{peers[0]} kommer øverst med prioriteringen din. Undersøk forslaget før du velger."
            if len(top_group) == 1
            else f"{len(top_group)} forslag med "
            + ", ".join(peers)
            + " deler førsteplassen med prioriteringen din. Undersøk forslagene før du velger."
        )
        explanation["tradeoff"] = (
            f"Referanse i utdypingen: {peers[0]}, forslag {reference['id']}. "
            + explanation["tradeoff"]
        )
        explanation["uncertainty"] += f" {HISTORY_CONTEXT}"
        return explanation
    if result["search_status"] != "fullfort":
        return {
            "short_answer": result["message"],
            "tradeoff": "Søket krever en framtidig vakt i arbeidsuken med én udekket plass.",
            "consequences": "Vaktlisten viser gjeldende dekning.",
            "uncertainty": "Kontroller målskift og registrert fravær før en ny vurdering.",
        }
    alternatives = result["alternatives"]
    statuses = Counter(a["control_status"] for a in alternatives)
    passed = sum(a["selectable"] for a in alternatives)
    affected_rules = {
        rule["rule"]
        for alternative in alternatives
        for person in alternative["consequences"]
        for rule in person["rules"]
        if rule["status"] in ("regelavvik", "uavklart")
    }
    topics = ", ".join(RULE_NAMES[code] for code in sorted(affected_rules))
    scope = (
        "Søket prøvde direkte erstattere. En flytting kan undersøkes med søkegrense 1."
        if result["search_limit"] == 0
        else "Søket prøvde direkte erstattere og forslag med inntil én flytting."
    )
    return {
        "short_answer": "Ingen fullstendige forslag kan rangeres med disse opplysningene.",
        "tradeoff": scope
        + " "
        + (
            f"Av {len(alternatives)} vurderte forslag har {statuses['regelavvik']} "
            f"regelavvik og {statuses['uavklart']} uavklart kontrollgrunnlag."
        ),
        "consequences": (
            f"{passed} fullstendige forslag besto kontrollen. De mangler data for rangering."
            if passed
            else "Vakta står fortsatt udekket. Ingen fullstendige forslag besto kontrollen."
        ),
        "uncertainty": f"{CONTROL_CONTEXT} "
        + (f"Avvik eller mangler gjaldt {topics}. " if topics else "")
        + "Detaljene i hvert forslag viser hvilke opplysninger kontrollen bygger på.",
    }
