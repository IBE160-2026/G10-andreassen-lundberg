import json
from datetime import timedelta

from fastapi.testclient import TestClient

from vaktmatch.config import DEFAULT_DATA_DIR, Settings
from vaktmatch.data import DatasetRepository
from vaktmatch.data.repository import GENERATED_DATASET_ID
from vaktmatch.main import create_app
from vaktmatch.rules import roster
from vaktmatch.rules.engine import RULE_SET, active_plan, coverage
from vaktmatch.rules.roster import generate_roster


def test_generated_roster_is_the_basis_for_absence_and_explanation():
    client = TestClient(
        create_app(
            Settings(
                data_dir=DEFAULT_DATA_DIR,
                static_dir=None,
                llm_provider="",
                _env_file=None,
            )
        )
    )
    base_path = "/api/datasets/fjordglott"
    source = client.get(f"{base_path}/state").json()
    wednesday = source["assessment_time"][:10]
    versions = {item["id"]: item["version"] for item in client.get("/api/datasets").json()}
    response = client.post(f"{base_path}/generate")
    assert response.status_code == 200
    draft = response.json()
    info = draft["dataset"]
    assert info["id"] == "fjordglott-generert"
    current_version = source["dataset"]["version"]
    stale = client.post(f"{base_path}/generate", json={"version": "gammel-kilde"})
    assert stale.status_code == 409
    assert "Last inn grunnlaget på nytt" in stale.json()["message"]
    assert client.post(f"{base_path}/generate", json={"version": current_version}).json() == draft
    assert client.get(f"/api/datasets/{info['id']}/state").json() == draft
    assert client.get(f"{base_path}/state").json() == source
    assert client.get(f"/api/datasets/{info['id']}").json() == info
    comparison = client.post(
        "/api/datasets/compare", json={"previous_id": "fjordglott", "next_id": info["id"]}
    )
    assert comparison.status_code == 200
    assert comparison.json()["next"] == info
    assert comparison.json()["same_family"]
    assert not comparison.json()["unchanged"]
    reverse = client.post(
        "/api/datasets/compare", json={"previous_id": info["id"], "next_id": "fjordglott"}
    )
    assert reverse.status_code == 200
    assert reverse.json()["previous"] == info
    assert reverse.json()["next"] == source["dataset"]
    assert reverse.json()["same_family"]
    assert [(c["id"], c["before"], c["after"]) for c in reverse.json()["changes"]] == [
        (c["id"], c["after"], c["before"]) for c in comparison.json()["changes"]
    ]
    assert client.post("/api/datasets/hovedscenario/generate").status_code == 422
    assert info["id"] not in {dataset["id"] for dataset in client.get("/api/datasets").json()}
    assert all(a in draft["assignments"] for a in source["assignments"] if a["locked"])
    assert {person["control_status"] for person in draft["current_controls"]} == {"bestatt"}
    phone_shift = next(
        item for item in draft["coverage"] if item["shift_id"] == f"{wednesday}-vakttelefon"
    )
    assert phone_shift["assigned"] == ["A07"]

    basis = {"dataset_id": info["id"], "version": info["version"], "absences": []}
    week = client.post("/api/explain/week", json=basis)
    assert week.status_code == 200
    assert week.json()["mode"] == "standard"
    assert "låste tildelinger" in week.json()["explanation"]["tradeoff"]
    assert RULE_SET in week.json()["explanation"]["uncertainty"]
    assert client.post("/api/explain/week", json={**basis, "version": "gammel"}).status_code == 409
    target = f"{wednesday}-drift-dag"
    absence = {"employee_id": "A01", "shift_id": target}
    preview = client.post(
        "/api/absences/preview",
        json={**basis, "employee_id": "A01", "start_shift_id": target, "calendar_days": 1},
    )
    assert preview.status_code == 200
    assert any(
        row["shift"]["id"] == target and row["eligible"] for row in preview.json()["affected"]
    )
    marked = client.post("/api/absences/simulate", json={**basis, "absence": absence})
    assert marked.status_code == 200
    week_after = client.post(
        "/api/explain/week", json={**basis, "absences": marked.json()["absences"]}
    )
    assert week_after.status_code == 200
    rows = marked.json()["coverage"]
    required = sum(row["required"] for row in rows)
    uncovered = sum(row["uncovered"] for row in rows)
    short_answer = week_after.json()["explanation"]["short_answer"]
    assert f"{required - uncovered} av {required}" in short_answer
    assert short_answer != week.json()["explanation"]["short_answer"]
    request = {
        **basis,
        "absences": marked.json()["absences"],
        "target_shift_id": target,
        "search_limit": 0,
    }
    evaluation = client.post("/api/evaluate", json=request)
    assert evaluation.status_code == 200
    alternatives = evaluation.json()["alternatives"]
    assert not any(a["selectable"] for a in alternatives if a["candidate_id"] == "A07")
    recommended = next(a for a in alternatives if a["rank"] == 1)
    explanation = client.post("/api/explain", json={**request, "alternative_id": recommended["id"]})
    assert explanation.status_code == 200
    assert explanation.json()["explanation"]["short_answer"]
    context = client.post(
        "/api/explain/context", json={**request, "alternative_id": recommended["id"]}
    )
    assert context.status_code == 200
    assert context.json()["mode"] == "standard"
    assert "uketimer" in context.json()["explanation"]["tradeoff"]
    assert (
        client.post("/api/explain/context", json={**request, "alternative_id": "feil"}).status_code
        == 422
    )
    refreshed = client.post("/api/state", json={**basis, "absences": marked.json()["absences"]})
    assert refreshed.status_code == 200
    assert refreshed.json()["coverage"] == marked.json()["coverage"]
    assert client.post("/api/state", json={**basis, "version": "gammel"}).status_code == 409

    confirmed = client.post(
        "/api/evaluate",
        json={**request, "dataset_id": "fjordglott-vikar", "version": versions["fjordglott-vikar"]},
    )
    assert confirmed.status_code == 200
    assert confirmed.json()["alternatives"][0]["candidate_id"] == "V01"
    assert confirmed.json()["alternatives"][0]["rank"] == 1
    updated = client.post(
        "/api/evaluate",
        json={
            **request,
            "dataset_id": "fjordglott-oppdatert",
            "version": versions["fjordglott-oppdatert"],
        },
    )
    assert updated.status_code == 200
    assert updated.json()["search_status"] == "utenfor_omfang"
    assert next(row for row in updated.json()["coverage"] if row["shift_id"] == target) == {
        "shift_id": target,
        "assigned": ["A07", "A08"],
        "uncovered": 0,
        "required": 2,
    }


def test_roster_preserves_source_absence_and_reports_unfilled_shift():
    source = DatasetRepository(DEFAULT_DATA_DIR).get_dataset("fjordglott")
    target = f"{source.assessment_time.date()}-vakttelefon"
    monday = source.week_start.date()
    source_absence = next(a for a in source.assignments if a.shift_id == target).model_copy(
        update={"absent": True}
    )
    protected = [
        next(a for a in source.assignments if a.shift_id == shift_id).model_copy(
            update={"locked": False}
        )
        for shift_id in (
            f"{monday - timedelta(days=3)}-drift-dag",  # Historikk.
            f"{monday}-drift-dag",  # Påbegynt i demouken.
            f"{source.week_end.date()}-drift-dag",  # Etter demouken.
        )
    ]
    unchanged = {a.id: a for a in [source_absence, *protected]}
    source = source.model_copy(
        update={
            "assignments": [unchanged.get(a.id, a) for a in source.assignments],
            "employees": [p.model_copy(update={"availability": []}) for p in source.employees],
        }
    )

    draft = generate_roster(source, GENERATED_DATASET_ID)
    assert all(a in draft.assignments for a in unchanged.values())
    assert not any(a.shift_id == target and not a.absent for a in draft.assignments)
    rows = coverage(draft, active_plan(draft, []))
    assert next(row for row in rows if row["shift_id"] == target)["uncovered"] == 1


def test_roster_version_tracks_source_even_when_the_assignments_output_is_unchanged():
    source = DatasetRepository(DEFAULT_DATA_DIR).get_dataset("fjordglott")
    changed_source = source.model_copy(
        update={
            "assignments": [
                row if row.locked else row.model_copy(update={"id": "ny-kildetildeling"})
                for row in source.assignments
            ],
        }
    )
    original = generate_roster(source, GENERATED_DATASET_ID)
    updated = generate_roster(changed_source, GENERATED_DATASET_ID)
    assert original.assignments == updated.assignments
    assert original.dataset.version != updated.dataset.version
    assert generate_roster(source, GENERATED_DATASET_ID) == original


def test_generated_id_cannot_be_used_for_a_bundled_file(tmp_path):
    info = {"id": GENERATED_DATASET_ID, "version": "1", "title": "Kolliderende plan"}
    (tmp_path / "collision.json").write_text(json.dumps({"dataset": info}), encoding="utf-8")
    client = TestClient(create_app(Settings(data_dir=tmp_path, static_dir=None, _env_file=None)))
    assert client.get("/api/datasets").status_code == 503
    assert client.get(f"/api/datasets/{GENERATED_DATASET_ID}/state").status_code == 503


def test_roster_version_tracks_different_output_for_the_same_source(monkeypatch):
    source = DatasetRepository(DEFAULT_DATA_DIR).get_dataset("fjordglott")
    original = generate_roster(source, GENERATED_DATASET_ID)
    original_control = roster.control_person

    def reject_first_candidate(dataset, person, plan, proposed, added, absences):
        control = original_control(dataset, person, plan, proposed, added, absences)
        if person.id == "A07":
            return {**control, "control_status": "regelavvik"}
        return control

    monkeypatch.setattr(roster, "control_person", reject_first_candidate)
    updated = generate_roster(source, GENERATED_DATASET_ID)
    assert original.assignments != updated.assignments
    assert original.dataset.version != updated.dataset.version
