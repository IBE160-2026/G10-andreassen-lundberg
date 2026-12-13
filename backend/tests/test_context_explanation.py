import asyncio
import json
from functools import partial

import httpx
import pytest
from fastapi.testclient import TestClient
from pydantic import SecretStr

from vaktmatch.config import Settings
from vaktmatch.data import DatasetRepository
from vaktmatch.explain.service import FIELDS, ExplanationService, explanation_facts
from vaktmatch.main import create_app
from vaktmatch.rules.engine import RULE_SET, evaluate


def test_context_model_validation_and_limit_for_same_session():
    class Adapter:
        async def generate(self, snapshot):
            selection = {field: [field] for field in FIELDS}
            if snapshot["facts"]["short_answer"] == "ugyldig svar":
                selection["tradeoff"].append("ukjent faktum")
            return selection

    async def explain_samples():
        service = ExplanationService(
            Settings(llm_max_calls_per_session=1, _env_file=None), adapter=Adapter()
        )
        facts = {field: f"Fakta for {field}" for field in FIELDS}
        allowed = {field: [field] for field in FIELDS}
        valid = await service.explain_week(facts, allowed, "første fane")
        exhausted = await service.explain_week(facts, allowed, "første fane")
        invalid_facts = {**facts, "short_answer": "ugyldig svar"}
        invalid = await service.explain_week(invalid_facts, allowed, "andre fane")
        assert valid["mode"] == "model"
        assert valid["explanation"] == facts
        assert exhausted["mode"] == "standard"
        assert exhausted["explanation"] == facts
        assert invalid["mode"] == "fallback"
        assert invalid["explanation"] == invalid_facts

    asyncio.run(explain_samples())


@pytest.mark.parametrize("key", [None, SecretStr("syntetisk-chat-nokkel")])
def test_chat_adapter_sends_only_facts_and_accepts_fenced_json(monkeypatch, key):
    facts = {field: f"Fakta for {field}" for field in FIELDS}
    allowed = {field: [field] for field in FIELDS}
    selection = json.dumps(allowed)

    def respond(request):
        assert request.url == "http://127.0.0.1:11434/v1/chat/completions"
        assert request.headers.get("authorization") == (
            f"Bearer {key.get_secret_value()}" if key else None
        )
        payload = json.loads(request.content)
        assert payload["model"] == "syntetisk-modell"
        assert json.loads(payload["messages"][1]["content"]) == {
            "facts": facts,
            "allowed": allowed,
        }
        return httpx.Response(
            200,
            json={
                "choices": [{"message": {"content": f"```json\n{selection}\n```"}}],
            },
        )

    client = httpx.AsyncClient

    def use_test_transport(**options):
        return client(transport=httpx.MockTransport(respond), **options)

    monkeypatch.setattr("vaktmatch.explain.service.httpx.AsyncClient", use_test_transport)
    service = ExplanationService(
        Settings(
            explanation_adapter="chat-completions",
            explanation_model="syntetisk-modell",
            explanation_api_key=key,
            llm_api_key=SecretStr("syntetisk-anthropic-nokkel"),
            _env_file=None,
        )
    )

    answer = asyncio.run(service.explain_week(facts, allowed))
    assert answer["mode"] == "model"
    assert answer["explanation"] == facts


def test_partial_search_qualifies_ranking_in_both_explanation_endpoints(monkeypatch):
    app = create_app(Settings(llm_provider="", explanation_adapter="standard", _env_file=None))
    dataset = DatasetRepository(app.state.data_dir).get_dataset("hovedscenario")
    body = {
        "dataset_id": dataset.dataset.id,
        "version": dataset.dataset.version,
        "absences": [{"employee_id": "A01", "shift_id": "X"}],
        "target_shift_id": "X",
        "search_limit": 0,
        "criteria": ["P2"],
    }
    with TestClient(app) as client:
        full = client.post("/api/evaluate", json=body)
        assert full.status_code == 200
        assert full.json()["alternatives"][0]["candidate_id"] == "A03"

        monkeypatch.setattr("vaktmatch.api.routes.evaluate", partial(evaluate, max_combinations=1))
        partial_result = client.post("/api/evaluate", json=body)
        assert partial_result.status_code == 200
        result = partial_result.json()
        assert result["search_status"] == "avbrutt"
        assert result["combinations_examined"] == 1
        alternative = result["alternatives"][0]
        assert alternative["candidate_id"] == "A02"
        assert alternative["rank"] == 1 and alternative["selectable"]

        for endpoint, request in (
            ("/api/explain/context", body),
            ("/api/explain/context", {**body, "alternative_id": alternative["id"]}),
            ("/api/explain", {**body, "alternative_id": alternative["id"]}),
        ):
            response = client.post(endpoint, json=request)
            assert response.status_code == 200
            explanation = response.json()["explanation"]
            assert explanation["short_answer"].startswith("Søket ble avbrutt")
            assert "bare de undersøkte forslagene" in explanation["tradeoff"]
            assert RULE_SET in explanation["uncertainty"]

        assert result["summary_explanation"]["short_answer"].startswith("Søket ble avbrutt")
        _, _, facts, allowed = explanation_facts(result, alternative["id"])
        assert any("Intern scenarioregel" in facts[key] for key in allowed["consequences"])
        assert "Historikken gir kontekst" in facts["uncertainty"]
