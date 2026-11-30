"""KI-forklaring (FR-18, FR-19) med falsk modellklient. Ingen nettverkskall."""

import json
import time
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr

from vaktmatch.config import DEFAULT_DATA_DIR, Settings
from vaktmatch.data import DatasetRepository
from vaktmatch.data.schema import Absence
from vaktmatch.explain import ClaudeExplainer, RuleBasedExplainer, get_explainer
from vaktmatch.explain.demoflow import compare_explanation
from vaktmatch.explain.llm import build_facts, validate
from vaktmatch.main import create_app
from vaktmatch.rules.engine import evaluate

GOOD = {
    "short_answer": "A03 er bestått og dekker vakten X, men står på rang 2.",
    "tradeoff": "A03 går fra 32 til 40 uketimer, A02 fra 24 til 32. Etter P1 kommer A02 først; "
    "kostnaden er 1 800,00 NOK for begge.",
    "consequences": "Bare A03 og vakt X berøres. Vaktlisten endres ikke.",
    "uncertainty": "Ingenting mangler, men scenarioreglene er avgrensede.",
}


class FakeMessages:
    def __init__(self, answer=None, delay=0.0, error=None, stop_reason="end_turn"):
        self.answer, self.delay, self.error, self.stop_reason = answer, delay, error, stop_reason
        self.calls = []

    def create(self, **kwargs):
        self.calls.append(kwargs)
        if self.delay:
            time.sleep(self.delay)
        if self.error:
            raise self.error
        text = json.dumps(self.answer, ensure_ascii=False)
        return SimpleNamespace(
            stop_reason=self.stop_reason, content=[SimpleNamespace(type="text", text=text)]
        )


def fake_client(**kwargs):
    return SimpleNamespace(messages=FakeMessages(**kwargs))


@pytest.fixture(scope="module")
def scenario():
    dataset = DatasetRepository(DEFAULT_DATA_DIR).get_dataset("hovedscenario")
    result = evaluate(dataset, [Absence(employee_id="A01", shift_id="X")], "X", 0, ["P1"])
    alternative = next(a for a in result["alternatives"] if a["candidate_id"] == "A03")
    reference = next(a for a in result["alternatives"] if a["rank"] == 1)
    ids = {e.id for e in dataset.employees} | {s.id for s in dataset.shifts}
    return alternative, reference, ids


def explainer(client, timeout=2.0, max_calls=20):
    return ClaudeExplainer(client, "claude-haiku-5-5", timeout, max_calls)


def run(explainer_, scenario, session="s1"):
    alternative, reference, ids = scenario
    return explainer_.explain_difference(alternative, reference, ["P1"], session, ids)


def standard(scenario):
    alternative, reference, _ = scenario
    return compare_explanation(alternative, reference, ["P1"])


def test_accepted_answer_is_shown_as_ki(scenario):
    client = fake_client(answer=GOOD)
    mode, message, text = run(explainer(client), scenario)
    assert mode == "ki"
    assert text == GOOD
    assert "språkmodell" in message
    call = client.messages.calls[0]
    assert call["model"] == "claude-haiku-5-5"
    assert call["output_config"]["format"]["type"] == "json_schema"
    # Modellen får bare kontrollfakta, ikke hele datasettet.
    prompt = call["messages"][0]["content"]
    assert "A03" in prompt and "A02" in prompt and "A05" not in prompt


@pytest.mark.parametrize(
    "field, wrong",
    [
        ("short_answer", "A03 er bestått og dekker vakten X, men står på rang 1."),
        ("tradeoff", "A03 går fra 32 til 38 uketimer."),
        ("consequences", "A03 og A05 berøres. Vaktlisten endres ikke."),
        ("short_answer", "A03 har regelavvik."),
        ("short_answer", "A03 dekker vakten X."),
        ("uncertainty", "Kostnaden er 2 280,00 NOK."),
    ],
)
def test_answer_that_disagrees_with_control_is_discarded(scenario, field, wrong):
    answer = {**GOOD, field: wrong}
    mode, message, text = run(explainer(fake_client(answer=answer)), scenario)
    assert mode == "standard"
    assert "KI-svaret ble ikke brukt" in message
    assert text == standard(scenario)


def test_malformed_answer_is_discarded(scenario):
    mode, message, _ = run(
        explainer(fake_client(answer={"short_answer": "A03 er bestått"})), scenario
    )
    assert mode == "standard" and "KI-svaret ble ikke brukt" in message


def test_timeout_gives_standard_explanation(scenario):
    started = time.monotonic()
    mode, message, text = run(explainer(fake_client(answer=GOOD, delay=1.0), timeout=0.1), scenario)
    assert time.monotonic() - started < 0.8
    assert mode == "standard"
    assert "KI-svaret ble ikke brukt" in message and "sekunder" in message
    assert text == standard(scenario)


def test_model_error_and_refusal_give_standard_explanation(scenario):
    for client in (
        fake_client(error=RuntimeError("nede")),
        fake_client(answer=GOOD, stop_reason="refusal"),
    ):
        mode, message, _ = run(explainer(client), scenario)
        assert mode == "standard" and "KI-svaret ble ikke brukt" in message


def test_quota_is_per_session_and_stops_model_calls(scenario):
    client = fake_client(answer=GOOD)
    service = explainer(client, max_calls=2)
    assert [run(service, scenario)[0] for _ in range(3)] == ["ki", "ki", "standard"]
    mode, message, _ = run(service, scenario)
    assert "grensen på 2 KI-forklaringer" in message
    assert len(client.messages.calls) == 2
    assert run(service, scenario, session="s2")[0] == "ki"


def test_standard_explanations_pass_the_same_check():
    """Kontrollen godtar faktatro tekst: standardforklaringen for alle alternativer består."""
    dataset = DatasetRepository(DEFAULT_DATA_DIR).get_dataset("hovedscenario")
    result = evaluate(dataset, [Absence(employee_id="A01", shift_id="X")], "X", 0, ["P1"])
    ids = {e.id for e in dataset.employees} | {s.id for s in dataset.shifts}
    reference = next(a for a in result["alternatives"] if a["rank"] == 1)
    for alternative in result["alternatives"]:
        facts = build_facts(alternative, reference, ["P1"])
        text = compare_explanation(alternative, reference, ["P1"])
        if alternative["control_status"] == "bestatt":
            text["short_answer"] = text["short_answer"].replace(
                "oppfyller", "er bestått og oppfyller"
            )
        assert validate(text, facts, ids) == [], alternative["candidate_id"]


def test_no_key_uses_rule_based_without_client():
    assert isinstance(
        get_explainer(Settings(llm_provider="anthropic", _env_file=None)), RuleBasedExplainer
    )
    settings = Settings(llm_provider="anthropic", llm_api_key=SecretStr("x"), _env_file=None)
    assert isinstance(get_explainer(settings, client=fake_client(answer=GOOD)), ClaudeExplainer)


def body(alternative_id):
    return {
        "dataset_id": "hovedscenario",
        "version": "1.0",
        "absences": [{"employee_id": "A01", "shift_id": "X"}],
        "target_shift_id": "X",
        "search_limit": 0,
        "criteria": ["P1"],
        "alternative_id": alternative_id,
        "session_id": "test",
    }


def test_api_marks_ki_and_never_changes_the_evaluation(monkeypatch):
    settings = Settings(llm_provider="anthropic", llm_api_key=SecretStr("x"), _env_file=None)
    app = create_app(settings)
    app.state.explainer = get_explainer(settings, client=fake_client(answer=GOOD))
    client = TestClient(app)
    evaluation_body = {
        k: v for k, v in body("").items() if k not in ("alternative_id", "session_id")
    }
    before = client.post("/api/evaluate", json=evaluation_body).json()
    a03 = next(a for a in before["alternatives"] if a["candidate_id"] == "A03")
    response = client.post("/api/explain", json=body(a03["id"])).json()
    assert response["mode"] == "ki" and response["source"] == "anthropic"
    assert response["explanation"] == GOOD
    after = client.post("/api/evaluate", json=evaluation_body).json()
    strip = lambda r: [(a["id"], a["rank"], a["control_status"]) for a in r["alternatives"]]  # noqa: E731
    assert strip(before) == strip(after)
    assert client.get("/api/health").json()["explainer"] == "anthropic"


def test_api_without_key_reports_standard():
    client = TestClient(create_app(Settings(_env_file=None)))
    evaluation_body = {
        k: v for k, v in body("").items() if k not in ("alternative_id", "session_id")
    }
    a03 = next(
        a
        for a in client.post("/api/evaluate", json=evaluation_body).json()["alternatives"]
        if a["candidate_id"] == "A03"
    )
    response = client.post("/api/explain", json=body(a03["id"])).json()
    assert response["mode"] == "standard" and response["source"] == "regelbasert"
    assert "Standardforklaringen vises" in response["message"]
