from datetime import date, datetime, time
from zoneinfo import ZoneInfo

from .schema import Dataset, DatasetInfo, Interval

OSLO = ZoneInfo("Europe/Oslo")
MORNING_DATASET_ID = "fjordglott-morgen"
TODAY_DATASET_ID = "fjordglott-dagens-plan"
FJORDGLOTT_SOURCE_ID = "fjordglott"


def oslo_today() -> date:
    return datetime.now(OSLO).date()


def demo_day(dataset: Dataset, today: date) -> date:
    """Dagen morgenvisningen vurderer: i dag hvis Fjordgløtt har vakter som starter i dag
    innenfor dekningsperioden, ellers samme demodag som fullversjonen (søndag har ingen vakter)."""
    if any(
        shift.start.astimezone(OSLO).date() == today and shift.start < dataset.coverage_end
        for shift in dataset.shifts
    ):
        return today
    return dataset.assessment_time.astimezone(OSLO).date()


def daily_info(info: DatasetInfo, today: date, dataset_id: str) -> DatasetInfo:
    return info.model_copy(
        update={
            "id": dataset_id,
            "version": f"{info.version}+dag-{today}",
            "title": "Fjordgløtt · dagens plan" if dataset_id == TODAY_DATASET_ID else info.title,
            "description": "Dagens Fjordgløtt-plan med simulert vurdering kl. 06.30.",
        }
    )


def daily_snapshot(dataset: Dataset, today: date, dataset_id: str) -> Dataset:
    return dataset.model_copy(
        update={
            "dataset": daily_info(dataset.dataset, today, dataset_id),
            "assessment_time": datetime.combine(today, time(6, 30), OSLO),
        }
    )


def week_version(info: DatasetInfo, monday: date) -> DatasetInfo:
    if info.family_id != "fjordglott":
        return info
    return info.model_copy(update={"version": f"{info.version}+{monday}"})


def rebase_demo_week(dataset: Dataset, monday: date) -> Dataset:
    if dataset.dataset.family_id != "fjordglott":
        return dataset

    offset = monday - dataset.week_start.astimezone(OSLO).date()

    def move(value: datetime) -> datetime:
        return value.astimezone(OSLO) + offset

    def move_interval(interval: Interval) -> dict[str, datetime]:
        return {"start": move(interval.start), "end": move(interval.end)}

    shifts = []
    shift_ids = {}
    for shift in dataset.shifts:
        interval = move_interval(shift)
        source_day = shift.start.astimezone(OSLO).date().isoformat()
        shift_id = shift.id
        if shift_id.startswith(f"{source_day}-"):
            shift_id = f"{interval['start'].date()}{shift_id[len(source_day) :]}"
        shifts.append(shift.model_copy(update={"id": shift_id, **interval}))
        shift_ids[shift.id] = shift_id

    assignments = []
    for assignment in dataset.assignments:
        shift_id = shift_ids[assignment.shift_id]
        assignment_id = assignment.id
        if assignment_id.startswith(f"{assignment.shift_id}-"):
            assignment_id = shift_id + assignment_id.removeprefix(assignment.shift_id)
        assignments.append(
            assignment.model_copy(update={"id": assignment_id, "shift_id": shift_id})
        )

    employees = [
        employee.model_copy(
            update={
                "availability": [
                    interval.model_copy(update=move_interval(interval))
                    for interval in employee.availability
                ]
            }
        )
        if employee.availability is not None
        else employee
        for employee in dataset.employees
    ]
    supplements = (
        [
            supplement.model_copy(
                update={**move_interval(supplement), "shift_id": shift_ids.get(supplement.shift_id)}
            )
            for supplement in dataset.supplements
        ]
        if dataset.supplements is not None
        else None
    )

    shifted = dataset.model_copy(
        update={
            "dataset": week_version(dataset.dataset, monday),
            "assessment_time": move(dataset.assessment_time),
            "week_start": move(dataset.week_start),
            "week_end": move(dataset.week_end),
            "coverage_start": move(dataset.coverage_start),
            "coverage_end": move(dataset.coverage_end),
            "employees": employees,
            "shifts": shifts,
            "assignments": assignments,
            "supplements": supplements,
        }
    )
    return Dataset.model_validate(shifted.model_dump())
