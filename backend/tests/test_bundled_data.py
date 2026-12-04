from datetime import date, timedelta

from fastapi.testclient import TestClient

from vaktmatch.config import DEFAULT_DATA_DIR, Settings
from vaktmatch.data import DatasetRepository, repository
from vaktmatch.data.schema import Dataset
from vaktmatch.main import create_app


def test_bundled_datasets_are_valid():
    assert DatasetRepository(DEFAULT_DATA_DIR).list_datasets()


def test_fjordglott_preserves_local_hours_and_references_when_week_crosses_dst(monkeypatch):
    monday = date(2027, 3, 29)
    monkeypatch.setattr(repository, "current_monday", lambda: monday)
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
    monkeypatch.setattr(repository, "current_monday", lambda: monday)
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
