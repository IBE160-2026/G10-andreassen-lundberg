from datetime import datetime, timedelta
from typing import Annotated
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel

from .. import __version__
from ..data import DatasetInfo, DatasetNotFoundError, DatasetRepository
from ..data.demo_week import FJORDGLOTT_SOURCE_ID, MORNING_DATASET_ID, OSLO
from ..data.repository import GENERATED_DATASET_ID
from ..data.schema import Absence, Assignment, Dataset, Shift, utc
from ..explain import Explainer
from ..explain.demoflow import explain_evaluation, summary_explanation, with_search_scope
from ..explain.service import ExplanationService
from ..explain.week import week_explanation_facts
from ..rules.engine import active_plan, control_person, coverage, evaluate
from ..rules.roster import generate_roster
from .models import (
    AbsencePreviewRequest,
    AbsenceRequest,
    AbsenceResponse,
    Basis,
    CompareRequest,
    CompareResponse,
    ContextExplanationRequest,
    ContextExplanationResponse,
    EvaluationRequest,
    EvaluationResponse,
    ExplanationRequest,
    ExplanationResponse,
    PreviewResponse,
    StateResponse,
    WeekExplanationRequest,
)
from .presentation import readable_change
from .serialization import exact

router = APIRouter(prefix="/api")


def get_repository(request: Request) -> DatasetRepository:
    return DatasetRepository(request.app.state.data_dir)


def get_explainer_dep(request: Request) -> Explainer:
    return request.app.state.explainer


Repository = Annotated[DatasetRepository, Depends(get_repository)]
ExplainerDep = Annotated[Explainer, Depends(get_explainer_dep)]


def get_explanation_service(request: Request) -> ExplanationService:
    return request.app.state.explanation_service


ExplanationDep = Annotated[ExplanationService, Depends(get_explanation_service)]


class Health(BaseModel):
    status: str
    version: str
    explainer: str


@router.get("/health")
def health(explainer: ExplainerDep) -> Health:
    return Health(status="ok", version=__version__, explainer=explainer.name)


@router.get("/datasets")
def list_datasets(repository: Repository) -> list[DatasetInfo]:
    return repository.list_datasets()


def resolve_dataset(dataset_id: str, repository: DatasetRepository) -> Dataset:
    if dataset_id == GENERATED_DATASET_ID:
        return generate_roster(repository.get_dataset(FJORDGLOTT_SOURCE_ID), GENERATED_DATASET_ID)
    return repository.get_dataset(dataset_id)


@router.get("/datasets/{dataset_id}")
def get_dataset(dataset_id: str, repository: Repository) -> DatasetInfo:
    try:
        if dataset_id == GENERATED_DATASET_ID:
            return resolve_dataset(dataset_id, repository).dataset
        return repository.get_info(dataset_id)
    except DatasetNotFoundError:
        raise HTTPException(status_code=404, detail="Datasettet finnes ikke") from None


def load_basis(body: Basis, repository: DatasetRepository) -> Dataset:
    dataset = resolve_dataset(body.dataset_id, repository)
    if body.version != dataset.dataset.version:
        raise HTTPException(
            409, "Dataversjonen er utdatert. Last inn gjeldende data og vurder på nytt."
        )
    for absence in body.absences:
        if not any(
            a.employee_id == absence.employee_id and a.shift_id == absence.shift_id
            for a in dataset.assignments
        ):
            raise HTTPException(
                422, "Et tidligere fravær viser til en ukjent ansatt eller tildeling."
            )
        shift = next(s for s in dataset.shifts if s.id == absence.shift_id)
        require_morning_shift(dataset, shift)
        source_absence = any(
            a.employee_id == absence.employee_id and a.shift_id == absence.shift_id and a.absent
            for a in dataset.assignments
        )
        if (
            utc(shift.start) < utc(dataset.week_start)
            or utc(shift.start) >= utc(dataset.week_end)
            or (utc(shift.start) <= utc(dataset.assessment_time) and not source_absence)
        ):
            raise HTTPException(
                422,
                ("Fraværsgrunnlaget må gjelde framtidige vakter eller kildeført fravær i demouka."),
            )
    return dataset


def require_morning_shift(dataset: Dataset, shift: Shift) -> None:
    if dataset.dataset.id == MORNING_DATASET_ID and (
        shift.start.astimezone(OSLO).date() != dataset.assessment_time.astimezone(OSLO).date()
    ):
        raise HTTPException(422, "Morgenvisningen gjelder vakter som starter i dag.")


def morning_replacement_gaps(
    dataset: Dataset, absences: list[Absence], plan: list[Assignment]
) -> list[Absence]:
    """Finn vakter som står uten et direkte forslag ved ett nytt fravær."""
    today = dataset.assessment_time.astimezone(OSLO).date()
    upcoming = {
        shift.id
        for shift in dataset.shifts
        if shift.start.astimezone(OSLO).date() == today
        and utc(shift.start) > utc(dataset.assessment_time)
    }
    gaps = []
    for assignment in plan:
        if assignment.shift_id not in upcoming:
            continue
        absence = Absence(employee_id=assignment.employee_id, shift_id=assignment.shift_id)
        result = evaluate(dataset, [*absences, absence], assignment.shift_id, search_limit=0)
        if result["search_status"] == "fullfort" and not any(
            alternative["selectable"] for alternative in result["alternatives"]
        ):
            gaps.append(absence)
    return gaps


def state(dataset, absences):
    plan = active_plan(dataset, absences)
    weekly = {
        s.id
        for s in dataset.shifts
        if utc(s.start) < utc(dataset.week_end) and utc(s.end) > utc(dataset.week_start)
    }
    return {
        **dataset.model_dump(),
        **(
            {"direct_replacement_gaps": morning_replacement_gaps(dataset, absences, plan)}
            if dataset.dataset.id == MORNING_DATASET_ID
            else {}
        ),
        "coverage": coverage(dataset, plan),
        "current_controls": [
            control_person(
                dataset,
                e,
                plan,
                plan,
                [a for a in plan if a.employee_id == e.id and a.shift_id in weekly],
                absences,
            )
            for e in dataset.employees
            if any(a.employee_id == e.id and a.shift_id in weekly for a in plan)
        ],
    }


@router.get("/datasets/{dataset_id}/state", response_model=StateResponse)
def get_state(dataset_id: str, repository: Repository):
    return state(resolve_dataset(dataset_id, repository), [])


class RosterGenerationRequest(BaseModel):
    version: str


@router.post("/datasets/{dataset_id}/generate", response_model=StateResponse)
def generate_dataset(
    dataset_id: str, repository: Repository, body: RosterGenerationRequest | None = None
):
    if dataset_id != FJORDGLOTT_SOURCE_ID:
        raise HTTPException(422, "Turnusforslaget bruker det opprinnelige Fjordgløtt-datasettet.")
    source = repository.get_dataset(dataset_id)
    if body is not None and body.version != source.dataset.version:
        raise HTTPException(
            409, "Fjordgløtt er oppdatert. Last inn grunnlaget på nytt og lag et nytt forslag."
        )
    return state(generate_roster(source, GENERATED_DATASET_ID), [])


@router.post("/state", response_model=StateResponse)
def refresh_state(body: Basis, repository: Repository):
    return state(load_basis(body, repository), body.absences)


@router.post("/absences/simulate", response_model=AbsenceResponse)
def simulate_absence(body: AbsenceRequest, repository: Repository) -> dict:
    dataset = load_basis(body, repository)
    absence = body.absence
    assignment = next(
        (
            a
            for a in dataset.assignments
            if a.employee_id == absence.employee_id and a.shift_id == absence.shift_id
        ),
        None,
    )
    if assignment is None:
        raise HTTPException(422, "Velg en ansatt og en vakt vedkommende er tildelt.")
    shift = next(s for s in dataset.shifts if s.id == absence.shift_id)
    require_morning_shift(dataset, shift)
    if (
        utc(shift.start) <= utc(dataset.assessment_time)
        or utc(shift.start) < utc(dataset.week_start)
        or utc(shift.start) >= utc(dataset.week_end)
    ):
        raise HTTPException(
            422, "Velg en framtidig vakt helt innenfor demouka. Påbegynte vakter kan ikke velges."
        )
    duplicate = absence in body.absences or assignment.absent
    absences = list(body.absences)
    if absence not in absences:
        absences.append(absence)
    absences = sorted(set((a.employee_id, a.shift_id) for a in absences))
    active_absences = [Absence(employee_id=eid, shift_id=sid) for eid, sid in absences]
    plan = active_plan(dataset, active_absences)
    return {
        "dataset_id": dataset.dataset.id,
        "version": dataset.dataset.version,
        "absences": active_absences,
        "coverage": coverage(dataset, plan),
        **(
            {"direct_replacement_gaps": morning_replacement_gaps(dataset, active_absences, plan)}
            if dataset.dataset.id == MORNING_DATASET_ID
            else {}
        ),
        "message": "Fravær er allerede simulert for denne vakten."
        if duplicate
        else "Fraværet er simulert for valgt vakt. Finn alternativer når du er klar.",
    }


@router.post("/absences/preview", response_model=PreviewResponse)
def preview_absence(body: AbsencePreviewRequest, repository: Repository) -> dict:
    dataset = load_basis(body, repository)
    if not any(e.id == body.employee_id for e in dataset.employees):
        raise HTTPException(422, "Velg en kjent ansatt.")
    assigned = {a.shift_id for a in dataset.assignments if a.employee_id == body.employee_id}
    shift = next(
        (s for s in dataset.shifts if s.id == body.start_shift_id and s.id in assigned), None
    )
    if shift is None:
        raise HTTPException(422, "Velg en startvakt for denne ansatte.")
    require_morning_shift(dataset, shift)
    if dataset.dataset.id == MORNING_DATASET_ID and body.calendar_days != 1:
        raise HTTPException(422, "Morgenvisningen gjelder én kalenderdag.")
    oslo = ZoneInfo("Europe/Oslo")
    start = datetime.combine(shift.start.astimezone(oslo).date(), datetime.min.time(), oslo)
    try:
        end = start + timedelta(days=body.calendar_days)
    except (OverflowError, ValueError):
        raise HTTPException(422, "Perioden er for lang til en gyldig kalenderdato.") from None
    affected = []
    for item in sorted(dataset.shifts, key=lambda s: utc(s.start)):
        if item.id not in assigned or utc(item.start) >= utc(end) or utc(item.end) <= utc(start):
            continue
        eligible = utc(item.start) > utc(dataset.assessment_time) and utc(
            dataset.week_start
        ) <= utc(item.start) < utc(dataset.week_end)
        affected.append(
            {
                "shift": item,
                "eligible": eligible,
                "limitation": "" if eligible else "Påbegynt eller utenfor demouka.",
            }
        )
    return {"start": start, "end": end, "affected": affected}


def run_evaluation(body, repository, dataset=None):
    dataset = dataset or load_basis(body, repository)
    target = next((s for s in dataset.shifts if s.id == body.target_shift_id), None)
    if target is None:
        raise HTTPException(422, "Målskiftet finnes ikke i dette datasettet.")
    require_morning_shift(dataset, target)
    if dataset.dataset.id == MORNING_DATASET_ID and body.search_limit != 0:
        raise HTTPException(422, "Utvidet søk gjøres i fullversjonen på PC.")
    return explain_evaluation(
        evaluate(dataset, body.absences, body.target_shift_id, body.search_limit, body.criteria)
    )


@router.post("/evaluate", response_model=EvaluationResponse)
def evaluate_request(body: EvaluationRequest, repository: Repository) -> dict:
    dataset = load_basis(body, repository)
    result = run_evaluation(body, repository, dataset)
    names = {person.id: person.name for person in dataset.employees}
    return exact({**result, "summary_explanation": summary_explanation(result, names)})


def context_explanation_basis(body: ContextExplanationRequest, repository: DatasetRepository):
    dataset = load_basis(body, repository)
    result = run_evaluation(body, repository, dataset)
    if body.alternative_id is not None and not any(
        item["id"] == body.alternative_id for item in result["alternatives"]
    ):
        raise HTTPException(422, "Alternativet finnes ikke på dette grunnlaget. Kjør ny vurdering.")
    return result, {person.id: person.name for person in dataset.employees}


@router.post("/explain/context", response_model=ContextExplanationResponse)
async def explain_context(
    body: ContextExplanationRequest, repository: Repository, service: ExplanationDep
) -> dict:
    result, names = await run_in_threadpool(context_explanation_basis, body, repository)
    return await service.explain(result, body.alternative_id, names, body.session_id)


def week_explanation_basis(body: WeekExplanationRequest, repository: DatasetRepository):
    dataset = load_basis(body, repository)
    return week_explanation_facts(
        state(dataset, body.absences), dataset.dataset.id == GENERATED_DATASET_ID
    )


@router.post("/explain/week", response_model=ContextExplanationResponse)
async def explain_week(
    body: WeekExplanationRequest, repository: Repository, service: ExplanationDep
) -> dict:
    facts, allowed = await run_in_threadpool(week_explanation_basis, body, repository)
    return await service.explain_week(facts, allowed, body.session_id)


@router.post("/explain", response_model=ExplanationResponse)
def explain_request(
    body: ExplanationRequest, repository: Repository, explainer: ExplainerDep
) -> dict:
    dataset = load_basis(body, repository)
    result = run_evaluation(body, repository, dataset)
    alternative = next((a for a in result["alternatives"] if a["id"] == body.alternative_id), None)
    if alternative is None:
        raise HTTPException(422, "Alternativet finnes ikke på dette grunnlaget. Kjør ny vurdering.")
    reference = (
        None
        if dataset.dataset.id == MORNING_DATASET_ID
        else next((a for a in result["alternatives"] if a["rank"] == 1), None)
    )
    # Forklaringen får ferdige kontrollresultater og kan ikke endre dem (FR-19).
    known_ids = {e.id for e in dataset.employees} | {s.id for s in dataset.shifts}
    mode, message, explanation = explainer.explain_difference(
        alternative, reference, body.criteria, body.session_id, known_ids
    )
    return exact(
        {
            "mode": mode,
            "source": explainer.name if mode == "ki" else "regelbasert",
            "message": message,
            "explanation": with_search_scope(explanation, result["search_status"]),
            "reference_id": reference["id"] if reference else None,
        }
    )


@router.post("/datasets/compare", response_model=CompareResponse)
def compare_datasets(body: CompareRequest, repository: Repository) -> dict:
    previous = resolve_dataset(body.previous_id, repository)
    following = resolve_dataset(body.next_id, repository)
    changes = []
    for field in (
        "assessment_time",
        "week_start",
        "week_end",
        "coverage_start",
        "coverage_end",
        "supplements",
    ):
        old, new = getattr(previous, field), getattr(following, field)
        if old != new:
            changes.append(
                {"category": field, "id": field, "field": field, "before": old, "after": new}
            )
    for category in ("employees", "shifts", "assignments"):
        old = {item.id: item.model_dump() for item in getattr(previous, category)}
        new = {item.id: item.model_dump() for item in getattr(following, category)}
        for identifier in sorted(old.keys() | new.keys()):
            if identifier not in old or identifier not in new:
                changes.append(
                    {
                        "category": category,
                        "id": identifier,
                        "field": "objekt",
                        "before": old.get(identifier),
                        "after": new.get(identifier),
                    }
                )
            else:
                for field in old[identifier]:
                    if old[identifier][field] != new[identifier][field]:
                        changes.append(
                            {
                                "category": category,
                                "id": identifier,
                                "field": field,
                                "before": old[identifier][field],
                                "after": new[identifier][field],
                            }
                        )
    return exact(
        {
            "previous": previous.dataset,
            "next": following.dataset,
            # Tom familie bekrefter ikke at fravær kan overføres mellom datasettene.
            "same_family": bool(previous.dataset.family_id)
            and previous.dataset.family_id == following.dataset.family_id,
            "changes": [readable_change(change) for change in changes],
            "unchanged": not changes,
        }
    )
