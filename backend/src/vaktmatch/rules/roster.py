"""Bygg et syntetisk turnusforslag med samme kontroll som fraværsflyten."""

from hashlib import sha256

from ..data.schema import Assignment, Dataset, utc
from .engine import active_plan, control_person, week_hours
from .status import ControlStatus


def generate_roster(dataset: Dataset, dataset_id: str) -> Dataset:
    start = utc(dataset.week_start)
    end = utc(dataset.week_end)
    assessment = utc(dataset.assessment_time)
    shifts = sorted(
        (
            shift
            for shift in dataset.shifts
            if start <= utc(shift.start) < end and utc(shift.start) > assessment
        ),
        key=lambda shift: (utc(shift.start), shift.id),
    )
    rebuild = {shift.id for shift in shifts}
    kept = [
        assignment
        for assignment in dataset.assignments
        if assignment.shift_id not in rebuild or assignment.locked or assignment.absent
    ]
    plan = active_plan(dataset.model_copy(update={"assignments": kept}), [])
    used_pairs = {(assignment.shift_id, assignment.employee_id) for assignment in kept}
    used_ids = {assignment.id for assignment in kept}
    additions = []

    for shift in shifts:
        missing = shift.required_count - sum(a.shift_id == shift.id for a in plan)
        if missing <= 0:
            continue
        candidates = sorted(
            (person for person in dataset.employees if (shift.id, person.id) not in used_pairs),
            key=lambda person: (week_hours(dataset, person.id, plan), person.id),
        )
        for person in candidates:
            assignment_id = f"generert-{shift.id}-{person.id}"
            while assignment_id in used_ids:
                assignment_id += "-"
            assignment = Assignment(id=assignment_id, shift_id=shift.id, employee_id=person.id)
            proposed = [*plan, assignment]
            control = control_person(dataset, person, plan, proposed, [assignment], [])
            if control["control_status"] != ControlStatus.PASSED:
                continue
            plan = proposed
            additions.append(assignment)
            used_ids.add(assignment_id)
            missing -= 1
            if missing == 0:
                break

    result = dataset.model_copy(update={"assignments": [*kept, *additions]})
    digest = sha256()
    digest.update(dataset.model_dump_json().encode("utf-8"))
    digest.update(result.model_dump_json().encode("utf-8"))
    version = digest.hexdigest()[:12]
    info = dataset.dataset.model_copy(
        update={
            "id": dataset_id,
            "version": version,
            "title": "Fjordgløtt – generert vaktplan",
            "description": "Forslag for framtidige vakter i demouka. Låste tildelinger beholdes.",
        }
    )
    return result.model_copy(update={"dataset": info})
