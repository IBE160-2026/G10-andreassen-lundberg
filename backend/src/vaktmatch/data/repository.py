import json
from datetime import date, timedelta
from pathlib import Path

from pydantic import ValidationError

from .demo_week import (
    FJORDGLOTT_SOURCE_ID,
    MORNING_DATASET_ID,
    TODAY_DATASET_ID,
    daily_info,
    daily_snapshot,
    demo_day,
    oslo_today,
    rebase_demo_week,
    week_version,
)
from .schema import Dataset, DatasetInfo

GENERATED_DATASET_ID = "fjordglott-generert"


class DatasetNotFoundError(LookupError):
    pass


class DatasetLoadError(ValueError):
    """Datagrunnlaget kan ikke brukes; API-kontrakten håndteres i SCRUM-22."""


class DatasetRepository:
    """Leser datasett fra JSON-filer i én mappe. Filene endres aldri herfra."""

    def __init__(self, data_dir: Path) -> None:
        self._data_dir = data_dir
        self._today = oslo_today()
        self._monday = self._today - timedelta(days=self._today.weekday())
        self._demo_day: date | None = None

    def _daily_day(self) -> date:
        if self._demo_day is None:
            self._demo_day = demo_day(self._read_dataset(FJORDGLOTT_SOURCE_ID), self._today)
        return self._demo_day

    def list_datasets(self) -> list[DatasetInfo]:
        if not self._data_dir.is_dir():
            raise DatasetLoadError(f"Datasettmappen finnes ikke: {self._data_dir}")
        datasets = []
        seen = set()
        for path in sorted(self._data_dir.glob("*.json")):
            info = self._read_info(path)
            if info.id in (GENERATED_DATASET_ID, MORNING_DATASET_ID, TODAY_DATASET_ID):
                raise DatasetLoadError(f"Datasett-ID {info.id!r} er reservert for avledede planer")
            if info.id in seen:
                raise DatasetLoadError(f"Duplikat datasett-ID {info.id!r} i {path.name}")
            seen.add(info.id)
            datasets.append(week_version(info, self._monday))
        source = next((info for info in datasets if info.id == FJORDGLOTT_SOURCE_ID), None)
        if source is not None:
            datasets.append(daily_info(source, self._daily_day(), TODAY_DATASET_ID))
        return datasets

    def get_info(self, dataset_id: str) -> DatasetInfo:
        if dataset_id == MORNING_DATASET_ID:
            return daily_info(self.get_info(FJORDGLOTT_SOURCE_ID), self._daily_day(), dataset_id)
        for info in self.list_datasets():
            if info.id == dataset_id:
                return info
        raise DatasetNotFoundError(dataset_id)

    def get_dataset(self, dataset_id: str) -> Dataset:
        if dataset_id in (MORNING_DATASET_ID, TODAY_DATASET_ID):
            return daily_snapshot(
                self.get_dataset(FJORDGLOTT_SOURCE_ID), self._daily_day(), dataset_id
            )
        self.get_info(dataset_id)
        return self._read_dataset(dataset_id)

    def _read_dataset(self, dataset_id: str) -> Dataset:
        for path in sorted(self._data_dir.glob("*.json")):
            if self._read_info(path).id == dataset_id:
                try:
                    dataset = Dataset.model_validate_json(path.read_text(encoding="utf-8"))
                    return rebase_demo_week(dataset, self._monday)
                except (OSError, UnicodeError, ValueError) as error:
                    raise DatasetLoadError("Datasettet mangler gyldig kontrollgrunnlag") from error
        raise DatasetNotFoundError(dataset_id)

    @staticmethod
    def _read_info(path: Path) -> DatasetInfo:
        try:
            raw = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(raw, dict):
                raise ValueError("JSON-roten må være et objekt")
            return DatasetInfo.model_validate(raw["dataset"])
        except (OSError, UnicodeError, ValueError, KeyError, ValidationError) as error:
            raise DatasetLoadError(
                f"Kan ikke lese gyldige datasettmetadata fra {path.name}"
            ) from error
