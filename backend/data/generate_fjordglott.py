"""Gjenskap de versjonerte, syntetiske planene for Fjordgløtt driftssenter."""

import json
from copy import deepcopy
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from generate_demo import NAMES, ROOT

OSLO = ZoneInfo("Europe/Oslo")
WEEK_START = date(2026, 11, 16)
WEDNESDAY = WEEK_START + timedelta(days=2)
DRIFT = "Driftsvakt"
PHONE = "Vakttelefon"
TECH = "Teknisk beredskap"
TARGET = f"{WEDNESDAY}-drift-dag"

# Avtalte uketimer, syntetisk timesats og kompetanse.
EMPLOYEES = {
    "A01": (32, 280, (DRIFT,)),
    "A02": (40, 275, (DRIFT, PHONE)),
    "A03": (40, 285, (DRIFT, PHONE)),
    "A04": (32, 290, (DRIFT, TECH)),
    "A05": (32, 285, (DRIFT, TECH)),
    "A06": (24, 255, (DRIFT,)),
    "A07": (24, 260, (DRIFT, PHONE)),
    "A08": (32, 295, (DRIFT, TECH)),
    "V01": (24, 335, (DRIFT,)),
    "V02": (24, 350, (DRIFT, PHONE, TECH)),
    "V03": (24, 340, (DRIFT, PHONE)),
}
PERSON_NAMES = {**NAMES, "V02": "Iben Sæther", "V03": "Tobias Rønning"}

# Ukedag (mandag = 0), start og slutt for bekreftet tilgjengelighet.
ON_CALL = {
    "V02": [(day, 7, 15) for day in (0, 1, 3, 4, 5)],
    "V03": [(day, 14, 22) for day in range(5)] + [(5, 7, 15)],
}

# Mandag til lørdag: driftsvakt dag, vakttelefon, teknisk beredskap, driftsvakt kveld.
# Lørdag har redusert drift. Søndag er stengt.
ROSTER = (
    (("A01", "A02"), ("A03",), ("A04",), ("A06",)),
    (("A03", "A02"), ("A07",), ("A08",), ("A05",)),
    (("A01", "A08"), ("A02",), ("A04",), ("A06",)),
    (("A01", "A05"), ("A07",), ("A08",), ("A03",)),
    (("A02", "A06"), ("A07",), ("A05",), ("A04",)),
    (("A03",), ("A02",), (), ()),
)
SHIFTS = (
    ("drift-dag", DRIFT, 7, 15, 2, 1),
    ("vakttelefon", PHONE, 7, 15, 1, 1),
    ("teknisk", TECH, 7, 15, 1, 0),
    ("drift-kveld", DRIFT, 14, 22, 1, 0),
)
# Enkeltbytter i fire historikkuker. Nøklene angir uke, ukedag og vakttype.
HISTORY = {
    (-4, 3, "drift-dag"): ("A01", "A04"),
    (-3, 0, "vakttelefon"): ("A07",),
    (-2, 0, "drift-kveld"): ("A05",),
    (-1, 4, "teknisk"): ("A08",),
}


def stamp(day, hour=0, minute=0):
    return datetime.combine(day, time(hour, minute), OSLO).isoformat()


def window(day, start, end):
    return {"start": stamp(day, start), "end": stamp(day, end)}


def assignment(shift_id, person, *, locked):
    return {
        "id": f"{shift_id}-{person}",
        "shift_id": shift_id,
        "employee_id": person,
        "locked": locked,
        "absent": False,
    }


def build_plan():
    availability = {person: [] for person in EMPLOYEES}
    shifts, assignments, supplements = [], [], []
    for week in range(-4, 2):
        roster = ROSTER if week < 1 else ROSTER[:1]
        for weekday, staffed in enumerate(roster):
            day = WEEK_START + timedelta(weeks=week, days=weekday)
            for (key, skill, start, end, weekday_need, saturday_need), scheduled in zip(
                SHIFTS, staffed, strict=True
            ):
                required = saturday_need if weekday == 5 else weekday_need
                people = HISTORY.get((week, weekday, key), scheduled)
                if not required:
                    continue
                shift_id = f"{day}-{key}"
                interval = window(day, start, end)
                shifts.append(
                    {
                        "id": shift_id,
                        "required_skill": skill,
                        "required_count": required,
                        **interval,
                    }
                )
                for person in people:
                    assignments.append(
                        assignment(
                            shift_id, person, locked=(day, key) != (WEDNESDAY, "vakttelefon")
                        )
                    )
                    availability[person].append(interval)
                if key == "drift-kveld":
                    supplements.append({"shift_id": shift_id, "rate": "45", **window(day, 17, 22)})
                elif weekday == 5:
                    supplements.append({"shift_id": shift_id, "rate": "55", **interval})
                elif key == "drift-dag":
                    supplements.append({"shift_id": shift_id, "rate": "30", **window(day, 7, 8)})

    for person in ("A03", "A05", "A07"):
        availability[person].append(window(WEDNESDAY, 7, 15))
    friday = WEEK_START + timedelta(days=4)
    for person in ("A01", "A08"):
        availability[person].append(window(friday, 14, 22))
    for person, windows in ON_CALL.items():
        availability[person].extend(
            window(WEEK_START + timedelta(days=day), start, end) for day, start, end in windows
        )

    return {
        "assessment_time": stamp(WEDNESDAY, 6, 30),
        "week_start": stamp(WEEK_START),
        "week_end": stamp(WEEK_START + timedelta(days=7)),
        "coverage_start": stamp(WEEK_START - timedelta(weeks=4)),
        "coverage_end": stamp(WEEK_START + timedelta(days=8)),
        "employees": [
            {
                "id": person,
                "name": PERSON_NAMES[person],
                "kind": "external" if person == "V01" or person in ON_CALL else "internal",
                "skills": list(skills),
                "availability": None
                if person == "V01"
                else sorted(availability[person], key=lambda item: item["start"]),
                "contract_hours": str(contract),
                "hourly_rate": str(rate),
                "work_context_complete": True,
                "history_complete": True,
                "history_source": "Fjordgløtts syntetiske vaktjournal",
            }
            for person, (contract, rate, skills) in EMPLOYEES.items()
        ],
        "shifts": shifts,
        "assignments": assignments,
        "supplements": supplements,
    }


def save(plan, identifier, version, title, description):
    data = {
        "dataset": {
            "id": identifier,
            "version": version,
            "title": title,
            "family_id": "fjordglott",
            "description": description,
        },
        **plan,
    }
    (ROOT / f"{identifier}.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def main():
    original = build_plan()
    save(
        original,
        "fjordglott",
        "1.0.1",
        "Fjordgløtt driftssenter",
        "Fiktivt driftssenter med dags- og kveldsvakter, vakttelefon og teknisk beredskap.",
    )

    confirmed = deepcopy(original)
    vikar = next(person for person in confirmed["employees"] if person["id"] == "V01")
    vikar["availability"] = [window(WEDNESDAY, 7, 15)]
    save(
        confirmed,
        "fjordglott-vikar",
        "1.1.1",
        "Fjordgløtt – vikaren har meldt seg ledig",
        "Lea Strandli har bekreftet tilgjengelighet onsdag kl. 07–15. Vaktplanen er uendret.",
    )

    published = deepcopy(confirmed)
    absence = next(
        item
        for item in published["assignments"]
        if item["shift_id"] == TARGET and item["employee_id"] == "A01"
    )
    absence["absent"] = True
    published["assignments"].append(assignment(TARGET, "A07", locked=True))
    save(
        published,
        "fjordglott-oppdatert",
        "1.2.1",
        "Fjordgløtt – oppdatert vaktplan",
        "Majas fravær er registrert og Amira Bakke er satt inn på onsdagens driftsvakt.",
    )


if __name__ == "__main__":
    main()
