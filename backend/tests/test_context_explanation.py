import asyncio

from vaktmatch.config import Settings
from vaktmatch.explain.service import FIELDS, ExplanationService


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
