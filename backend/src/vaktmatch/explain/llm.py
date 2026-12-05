"""KI-forklaring av forskjellen mellom to kontrollerte alternativer (FR-18, FR-19).

Språkmodellen får bare ferdige fakta fra regelkontrollen og skriver de samme
fire feltene som standardforklaringen. Svaret kontrolleres før det vises:
nevner det personer, vakter, tall eller statuser som ikke finnes i faktaene,
forkastes det og standardforklaringen vises. KI-en kan derfor aldri endre
status, rangering eller valg; den kan bare formulere det som allerede er beregnet.
"""

import json
import logging
import re
import threading
from concurrent.futures import ThreadPoolExecutor
from concurrent.futures import TimeoutError as FutureTimeout
from decimal import Decimal, InvalidOperation

import anthropic

from .demoflow import compare_explanation

logger = logging.getLogger(__name__)

FIELDS = ("short_answer", "tradeoff", "consequences", "uncertainty")
# Statusord som ikke kan stå i svaret når ingen kontroll har statusen. «Uavklart»
# brukes også om kostnad og data generelt og kontrolleres bare i det korte svaret.
EXCLUSIVE_STATUS_WORDS = {"bestått": "bestatt", "regelavvik": "regelavvik"}
# Ord som oppgir statusen til det undersøkte alternativet i det korte svaret.
OWN_STATUS_WORDS = {
    "bestatt": ("bestått", "oppfyller"),
    "regelavvik": ("regelavvik",),
    "uavklart": ("uavklart",),
}
# Tall som kan forekomme i forklaringen uten å stå i faktaene: ukenumre, R1–R5,
# hvilegrensen (11 t), uketimegrensen (40 t), sju dager og prosent.
GENERAL_NUMBERS = {Decimal(n) for n in (0, 1, 2, 3, 4, 5, 6, 7, 11, 40, 100)}

MSG_KI = "KI-forklaringen er generert av en språkmodell og kontrollert mot regelresultatet."
MSG_REJECTED = (
    "KI-svaret ble ikke brukt fordi det ikke samsvarte med kontrollresultatet. "
    "Standardforklaringen vises."
)
MSG_TIMEOUT = (
    "KI-svaret ble ikke brukt fordi det tok mer enn {s:g} sekunder. Standardforklaringen vises."
)
MSG_QUOTA = (
    "KI-svaret ble ikke brukt fordi grensen på {n} KI-forklaringer i denne økten er nådd. "
    "Standardforklaringen vises."
)
MSG_ERROR = "KI-svaret ble ikke brukt fordi språkmodellen ikke svarte. Standardforklaringen vises."

SYSTEM_PROMPT = """Du forklarer forslag i VaktMatch, et beslutningsstøtteverktøy for \
mellomledere når en ansatt faller fra en vakt. Regelkontrollen er allerede gjort og er fasit. \
Du skal ikke vurdere, endre eller anbefale noe annet enn det faktaene viser, og lederen tar valget.

Skriv på norsk bokmål, kort og konkret, til en travel leder. Forklar det undersøkte \
alternativet. Sammenlign med det øverst rangerte når det finnes i faktaene.

Regler for svaret:
- Bruk bare personer, vakter, tall og statuser som står i faktaene. Ikke regn ut nye tall, \
ikke skriv datoer eller klokkeslett, og ikke nevn personer eller vakter som ikke er med.
- Skriv kontrollstatusen med nøyaktig ett av ordene «bestått», «regelavvik» eller «uavklart», \
slik faktaene oppgir den. short_answer skal nevne statusen til det undersøkte alternativet.
- short_answer: én til to setninger om hva forslaget er og hvordan det står seg.
- tradeoff: avveiningen mot det øverst rangerte etter de valgte kriteriene og kostnad. \
Uten et sammenligningsalternativ forklarer du hva det undersøkte forslaget innebærer.
- consequences: hvem og hvilke vakter som berøres. Vaktlisten endres ikke av forslaget.
- uncertainty: hva som mangler eller er uavklart i grunnlaget. Skriv at scenarioreglene er \
avgrensede hvis ingenting mangler."""

SCHEMA = {
    "type": "object",
    "properties": {field: {"type": "string"} for field in FIELDS},
    "required": list(FIELDS),
    "additionalProperties": False,
}

_NUMBER = re.compile(r"(?<![\w.,])\d{1,3}(?:[  ]\d{3})+(?:[.,]\d+)?|(?<![\w.,])\d+(?:[.,]\d+)?")
_executor = ThreadPoolExecutor(max_workers=4, thread_name_prefix="ki-forklaring")


def _decimal(text: str) -> Decimal | None:
    try:
        return Decimal(re.sub(r"[  ]", "", text).replace(",", ".")).normalize()
    except InvalidOperation:
        return None


def numbers_in(text: str) -> set[Decimal]:
    return {d for d in (_decimal(m) for m in _NUMBER.findall(text)) if d is not None}


def _percent(value) -> str | None:
    if value is None:
        return None
    return f"{Decimal(str(value)) * 100:.1f} %".replace(".", ",")


def _summary(alternative) -> dict:
    return {
        "hovedkandidat": alternative["candidate_id"],
        "type": alternative["kind"],
        "flyttinger": alternative["moves"],
        "kontrollstatus": alternative["control_status"],
        "dekning": alternative["coverage_status"],
        "rang": alternative["rank"],
        "P1_uketimer": alternative["p1"],
        "P2_andel_av_avtalte_timer": _percent(alternative["p2"]),
        "mangler_for_sortering": alternative["sorting_missing"],
        "berorte_ansatte": alternative["affected_employee_ids"],
        "berorte_vakter": alternative["affected_shift_ids"],
        "udekket": [c["shift_id"] for c in alternative["uncovered"]],
        "personer": [
            {
                "ansatt": c["employee_id"],
                "kontrollstatus": c["control_status"],
                "uketimer_for": c["hours_before"],
                "uketimer_etter": c["hours_after"],
                "regler": [{"regel": r["rule"], "status": r["status"]} for r in c["rules"]],
                "mangler": c["missing"],
            }
            for c in alternative["consequences"]
        ],
        "kostnad_nok": {
            "komplett": alternative["cost"]["complete"],
            "totalt": alternative["cost"]["total"],
            "differanse": alternative["cost"]["difference"],
            "mangler": alternative["cost"]["missing"],
        },
    }


def build_facts(alternative, reference, criteria) -> dict:
    return {
        "kriterier_i_prioritert_rekkefolge": criteria,
        "undersokt_alternativ": _summary(alternative),
        "overst_rangert": _summary(reference) if reference else None,
    }


def _walk(value):
    if isinstance(value, dict):
        for item in value.values():
            yield from _walk(item)
    elif isinstance(value, list):
        for item in value:
            yield from _walk(item)
    elif value is not None:
        yield value


def allowed_numbers(facts) -> set[Decimal]:
    allowed = set(GENERAL_NUMBERS)
    for value in _walk(facts):
        if isinstance(value, bool):
            continue
        if isinstance(value, int | float | Decimal):
            allowed.add(Decimal(str(value)).normalize())
        elif isinstance(value, str):
            allowed |= numbers_in(value)
    # Differanser leseren naturlig nevner: timeendring per person og avstand i P1.
    people = [
        p
        for key in ("undersokt_alternativ", "overst_rangert")
        if facts[key]
        for p in facts[key]["personer"]
    ]
    for person in people:
        if person["uketimer_for"] is not None and person["uketimer_etter"] is not None:
            before = Decimal(str(person["uketimer_for"]))
            after = Decimal(str(person["uketimer_etter"]))
            allowed.add((after - before).normalize())
    reference = facts["overst_rangert"]
    alternative = facts["undersokt_alternativ"]
    if (
        reference
        and reference["P1_uketimer"] is not None
        and alternative["P1_uketimer"] is not None
    ):
        gap = Decimal(str(alternative["P1_uketimer"])) - Decimal(str(reference["P1_uketimer"]))
        allowed.add(abs(gap).normalize())
    allowed |= {abs(n) for n in list(allowed)}
    return allowed


def _statuses(facts) -> set[str]:
    found = set()
    for key in ("undersokt_alternativ", "overst_rangert"):
        summary = facts.get(key)
        if not summary:
            continue
        found.add(summary["kontrollstatus"])
        for person in summary["personer"]:
            found.add(person["kontrollstatus"])
            found |= {rule["status"] for rule in person["regler"]}
    return found


def _mentioned_ids(text: str, ids) -> set[str]:
    return {i for i in ids if re.search(rf"(?<![\w-]){re.escape(i)}(?![\w-])", text)}


def fact_ids(facts) -> set[str]:
    ids = set()
    for key in ("undersokt_alternativ", "overst_rangert"):
        summary = facts[key]
        if not summary:
            continue
        ids.add(summary["hovedkandidat"])
        ids |= set(summary["berorte_ansatte"]) | set(summary["berorte_vakter"])
        ids |= set(summary["udekket"])
        ids |= {p["ansatt"] for p in summary["personer"]}
    return ids


def _rank_problems(text, facts) -> list[str]:
    """En setning som nevner én av kandidatene og en rang, må oppgi kandidatens egen rang."""
    ranks = {
        facts[key]["hovedkandidat"]: facts[key]["rang"]
        for key in ("undersokt_alternativ", "overst_rangert")
        if facts.get(key)
    }
    problems = []
    for sentence in re.split(r"(?<=[.!?])\s+", text):
        named = _mentioned_ids(sentence, ranks)
        stated = {
            int(n) for n in re.findall(r"\brang(?:ert)?\s+(?:nr\.?\s*)?(\d+)", sentence, re.I)
        }
        if len(named) == 1 and stated and stated != {ranks[next(iter(named))]}:
            problems.append(f"feil rang i setningen: {sentence!r}")
    return problems


def validate(answer, facts, known_ids) -> list[str]:
    """Returnerer avvik mellom KI-svaret og faktaene. Tom liste betyr godkjent."""
    problems = []
    if not isinstance(answer, dict) or set(answer) != set(FIELDS):
        return ["feil felt"]
    if any(not isinstance(answer[f], str) or not answer[f].strip() for f in FIELDS):
        return ["tomt felt"]
    if any(len(answer[f]) > 1200 for f in FIELDS):
        problems.append("for langt svar")
    text = " ".join(answer[f] for f in FIELDS)
    stray_ids = _mentioned_ids(text, set(known_ids) - fact_ids(facts))
    if stray_ids:
        problems.append(f"ukjente personer eller vakter: {sorted(stray_ids)}")
    stray_numbers = numbers_in(text) - allowed_numbers(facts)
    if stray_numbers:
        problems.append(f"tall som ikke finnes i kontrollresultatet: {sorted(stray_numbers)}")
    problems += _rank_problems(text, facts)
    lowered = text.lower()
    statuses = _statuses(facts)
    for word, status in EXCLUSIVE_STATUS_WORDS.items():
        if word in lowered and status not in statuses:
            problems.append(f"status som ikke finnes i kontrollresultatet: {word}")
    own_status = facts["undersokt_alternativ"]["kontrollstatus"]
    short = answer["short_answer"].lower()
    if not any(word in short for word in OWN_STATUS_WORDS[own_status]):
        problems.append(f"kort svar oppgir ikke statusen {own_status}")
    # Det korte svaret skal ikke tilskrive alternativet en status ingen av dets kontroller har.
    examined = facts["undersokt_alternativ"]
    own_facts = {own_status} | {p["kontrollstatus"] for p in examined["personer"]}
    for status in ("bestatt", "regelavvik"):
        if status not in own_facts and any(w in short for w in OWN_STATUS_WORDS[status]):
            problems.append(f"kort svar oppgir feil status: {status}")
    return problems


class ClaudeExplainer:
    """Forklarer med Claude. Faller alltid tilbake til standardforklaringen."""

    name = "anthropic"

    def __init__(self, client, model: str, timeout_seconds: float, max_calls_per_session: int):
        self.client = client
        self.model = model
        self.timeout_seconds = timeout_seconds
        self.max_calls = max_calls_per_session
        self._calls: dict[str, int] = {}
        self._lock = threading.Lock()

    def _reserve_call(self, session_id: str) -> bool:
        with self._lock:
            used = self._calls.get(session_id, 0)
            if used >= self.max_calls:
                return False
            self._calls[session_id] = used + 1
            return True

    def _ask(self, facts) -> dict:
        response = self.client.messages.create(
            model=self.model,
            max_tokens=4000,
            system=SYSTEM_PROMPT,
            output_config={"effort": "low", "format": {"type": "json_schema", "schema": SCHEMA}},
            messages=[
                {
                    "role": "user",
                    "content": "Fakta fra regelkontrollen:\n"
                    + json.dumps(facts, ensure_ascii=False, default=str, indent=1),
                }
            ],
        )
        if response.stop_reason != "end_turn":
            raise ValueError(f"uventet stopp: {response.stop_reason}")
        text = next(b.text for b in response.content if b.type == "text")
        return json.loads(text)

    def explain_difference(self, alternative, reference, criteria, session_id, known_ids):
        standard = compare_explanation(alternative, reference, criteria)
        if not self._reserve_call(session_id or "ukjent"):
            return "standard", MSG_QUOTA.format(n=self.max_calls), standard
        facts = build_facts(alternative, reference, criteria)
        future = _executor.submit(self._ask, facts)
        try:
            answer = future.result(timeout=self.timeout_seconds)
        except (FutureTimeout, anthropic.APITimeoutError):
            future.cancel()
            logger.warning("KI-forklaring: tidsavbrudd etter %s s", self.timeout_seconds)
            return "standard", MSG_TIMEOUT.format(s=self.timeout_seconds), standard
        except Exception as error:  # noqa: BLE001 - alle modellfeil gir standardforklaring
            logger.warning("KI-forklaring feilet: %s", type(error).__name__)
            return "standard", MSG_ERROR, standard
        problems = validate(answer, facts, known_ids)
        if problems:
            logger.warning("KI-svar forkastet: %s", "; ".join(problems))
            return "standard", MSG_REJECTED, standard
        return "ki", MSG_KI, {field: answer[field].strip() for field in FIELDS}
