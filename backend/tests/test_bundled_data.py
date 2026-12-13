from datetime import date, timedelta

from fastapi.testclient import TestClient

from vaktmatch.config import DEFAULT_DATA_DIR, Settings
from vaktmatch.data import DatasetRepository, repository
from vaktmatch.data.schema import Dataset
from vaktmatch.main import create_app
from vaktmatch.rules.engine import available


def test_bundled_datasets_are_valid():
    assert DatasetRepository(DEFAULT_DATA_DIR).list_datasets()


def test_fjordglott_on_call_windows_cover_most_shifts():
    dataset = DatasetRepository(DEFAULT_DATA_DIR).get_dataset("fjordglott")
    temps = [person for person in dataset.employees if person.id in ("V02", "V03")]
    assert len(temps) == 2 and all(person.kind == "external" for person in temps)
    assert not any(assignment.employee_id in ("V02", "V03") for assignment in dataset.assignments)
    shifts = [
        shift for shift in dataset.shifts if dataset.week_start <= shift.start < dataset.week_end
    ]
    covered = [
        shift
        for shift in shifts
        if any(
            shift.required_skill in (person.skills or []) and available(person, shift)
            for person in temps
        )
    ]
    assert (len(covered), len(shifts)) == (19, 22)


def test_fjordglott_preserves_local_hours_and_references_when_week_crosses_dst(monkeypatch):
    monday = date(2027, 3, 29)
    monkeypatch.setattr(repository, "oslo_today", lambda: monday)
    datasets = DatasetRepository(DEFAULT_DATA_DIR)
    updated = datasets.get_dataset("fjordglott-oppdatert")
    assert Dataset.model_validate(updated.model_dump()) == updated
    assert updated.week_start.date() == monday
    assert updated.coverage_start.utcoffset() == timedelta(hours=1)
    assert updated.week_start.utcoffset() == timedelta(hours=2)
    assert updated.assessment_time.isoformat() == "2027-03-31T06:30:00+02:00"
    target = next(s for s in updated.shifts if s.id == "2027-03-31-drift-dag")
    assert (target.start.hour, target.end.hour) == (7, 15)
    assert {
        a.employee_id for a in updated.assignments if a.shift_id == target.id and not a.absent
    } == {"A07", "A08"}
    amira = next(person for person in updated.employees if person.id == "A07")
    assert any(item.start <= target.start and target.end <= item.end for item in amira.availability)
    assert updated.dataset == datasets.get_info("fjordglott-oppdatert")
    assert datasets.get_dataset("hovedscenario").week_start.date() == date(2026, 10, 12)


def test_previous_fjordglott_week_is_rejected_after_rollover(monkeypatch):
    monday = date(2026, 11, 30)
    monkeypatch.setattr(repository, "oslo_today", lambda: monday)
    client = TestClient(create_app(Settings(static_dir=None, llm_provider="", _env_file=None)))
    endpoint = "/api/datasets/fjordglott/state"
    first = client.get(endpoint).json()
    basis = {"dataset_id": "fjordglott", "version": first["dataset"]["version"], "absences": []}
    assert client.post("/api/state", json=basis).status_code == 200

    monday += timedelta(days=7)
    following = client.get(endpoint).json()
    assert following["week_start"].startswith("2026-12-07T00:00:00")
    assert following["dataset"]["version"] != basis["version"]
    assert client.post("/api/state", json=basis).status_code == 409


def test_morning_marks_only_completed_searches_without_a_direct_replacement(monkeypatch):
    today = date(2026, 12, 2)
    monkeypatch.setattr(repository, "oslo_today", lambda: today)
    client = TestClient(create_app(Settings(static_dir=None, llm_provider="", _env_file=None)))
    path = "/api/datasets/fjordglott-morgen/state"
    morning = client.get(path).json()
    technical = {"employee_id": "A04", "shift_id": "2026-12-02-teknisk"}
    assert morning["direct_replacement_gaps"] == [technical]
    assert "direct_replacement_gaps" not in client.get("/api/datasets/fjordglott/state").json()

    basis = {
        "dataset_id": morning["dataset"]["id"],
        "version": morning["dataset"]["version"],
        "absences": [],
    }
    first = {"employee_id": "A01", "shift_id": "2026-12-02-drift-dag"}
    marked = client.post("/api/absences/simulate", json={**basis, "absence": first})
    assert marked.status_code == 200
    # Søket for medbemanningen på driftsvakta vil ha to udekkede plasser.
    assert marked.json()["direct_replacement_gaps"] == [technical]

    recorded = client.post(
        "/api/absences/simulate",
        json={**basis, "absences": marked.json()["absences"], "absence": technical},
    )
    assert recorded.status_code == 200
    assert recorded.json()["direct_replacement_gaps"] == []

    today = date(2026, 12, 4)
    assert client.get(path).json()["direct_replacement_gaps"] == []
    # Søndag har ingen vakter, så morgenvisningen bruker demodagen onsdag 02.12.
    today = date(2026, 12, 6)
    assert client.get(path).json()["direct_replacement_gaps"] == [technical]


def test_morning_assessment_is_daily_and_limits_operations_to_today(monkeypatch):
    today = date(2026, 12, 4)
    monkeypatch.setattr(repository, "oslo_today", lambda: today)
    client = TestClient(create_app(Settings(static_dir=None, llm_provider="", _env_file=None)))
    desktop = client.get("/api/datasets/fjordglott/state").json()
    endpoint = "/api/datasets/fjordglott-morgen/state"
    mobile = client.get(endpoint).json()
    assert mobile["assessment_time"] == "2026-12-04T06:30:00+01:00"
    assert desktop["assessment_time"] == "2026-12-02T06:30:00+01:00"
    assert mobile["shifts"] == desktop["shifts"]
    assert mobile["employees"] == desktop["employees"]
    assert all(info["id"] != "fjordglott-morgen" for info in client.get("/api/datasets").json())
    basis = {
        "dataset_id": mobile["dataset"]["id"],
        "version": mobile["dataset"]["version"],
        "absences": [],
    }
    target = "2026-12-04-drift-kveld"
    marked = client.post(
        "/api/absences/simulate",
        json={**basis, "absence": {"employee_id": "A04", "shift_id": target}},
    )
    assert marked.status_code == 200
    search = {
        **basis,
        "absences": marked.json()["absences"],
        "target_shift_id": target,
        "search_limit": 0,
    }
    result = client.post("/api/evaluate", json=search)
    assert result.status_code == 200
    assert {a["candidate_id"] for a in result.json()["alternatives"] if a["selectable"]} == {
        "A01",
        "A08",
        "V03",
    }
    assert result.json()["alternatives"][0]["candidate_id"] == "V03"
    second = result.json()["alternatives"][1]
    explanation = client.post("/api/explain", json={**search, "alternative_id": second["id"]})
    assert explanation.status_code == 200
    assert explanation.json()["reference_id"] is None
    assert second["candidate_id"] in explanation.json()["explanation"]["short_answer"]

    technical = client.post(
        "/api/evaluate",
        json={
            **basis,
            "target_shift_id": "2026-12-04-teknisk",
            "search_limit": 0,
            "absences": [{"employee_id": "A05", "shift_id": "2026-12-04-teknisk"}],
        },
    )
    assert technical.status_code == 200
    assert technical.json()["alternatives"][0]["candidate_id"] == "V02"
    assert technical.json()["alternatives"][0]["selectable"]
    assert client.post("/api/evaluate", json={**search, "search_limit": 1}).status_code == 422
    tomorrow = "2026-12-05-drift-dag"
    assert (
        client.post(
            "/api/evaluate",
            json={**basis, "target_shift_id": tomorrow, "search_limit": 0},
        ).status_code
        == 422
    )

    off_day = {"employee_id": "A03", "shift_id": tomorrow}
    assert (
        client.post("/api/absences/simulate", json={**basis, "absence": off_day}).status_code == 422
    )
    assert client.post("/api/state", json={**basis, "absences": [off_day]}).status_code == 422
    for shift_id, employee_id, days in ((tomorrow, "A03", 1), (target, "A04", 2)):
        preview = client.post(
            "/api/absences/preview",
            json={
                **basis,
                "employee_id": employee_id,
                "start_shift_id": shift_id,
                "calendar_days": days,
            },
        )
        assert preview.status_code == 422

    today += timedelta(days=1)
    assert client.get(endpoint).json()["assessment_time"] == "2026-12-05T06:30:00+01:00"
    assert client.post("/api/state", json=basis).status_code == 409


def test_desktop_daily_plan_can_assess_monday_with_reassignment(monkeypatch):
    monday = date(2026, 11, 30)
    monkeypatch.setattr(repository, "oslo_today", lambda: monday)
    client = TestClient(create_app(Settings(static_dir=None, llm_provider="", _env_file=None)))
    dataset_id = "fjordglott-dagens-plan"
    plan = client.get(f"/api/datasets/{dataset_id}/state").json()
    assert plan["dataset"] in client.get("/api/datasets").json()
    assert plan["assessment_time"] == "2026-11-30T06:30:00+01:00"
    target = "2026-11-30-drift-dag"
    search = client.post(
        "/api/evaluate",
        json={
            "dataset_id": dataset_id,
            "version": plan["dataset"]["version"],
            "absences": [{"employee_id": "A01", "shift_id": target}],
            "target_shift_id": target,
            "search_limit": 1,
        },
    )
    assert search.status_code == 200
    assert search.json()["search_status"] == "fullfort"


def test_day_without_shifts_falls_back_to_the_desktop_demo_day(monkeypatch):
    sunday = date(2026, 12, 6)
    monkeypatch.setattr(repository, "oslo_today", lambda: sunday)
    client = TestClient(create_app(Settings(static_dir=None, llm_provider="", _env_file=None)))
    desktop = client.get("/api/datasets/fjordglott/state").json()
    for dataset_id in ("fjordglott-morgen", "fjordglott-dagens-plan"):
        plan = client.get(f"/api/datasets/{dataset_id}/state").json()
        assert plan["assessment_time"] == desktop["assessment_time"] == "2026-12-02T06:30:00+01:00"
        assert plan["dataset"]["version"].endswith("+dag-2026-12-02")
    listed = {info["id"]: info for info in client.get("/api/datasets").json()}
    plan = client.get("/api/datasets/fjordglott-dagens-plan/state").json()
    assert listed["fjordglott-dagens-plan"] == plan["dataset"]
    morning = client.get("/api/datasets/fjordglott-morgen/state").json()
    basis = {
        "dataset_id": "fjordglott-morgen",
        "version": morning["dataset"]["version"],
        "absences": [],
    }
    assert client.post("/api/state", json=basis).status_code == 200
