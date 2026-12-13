import type { Shift } from '../api'
import { shiftWhen } from '../calendarDates'

export function ShiftType({ skill }: { skill: string }) {
  return <span className="shift-type" data-shift-type={skill.trim()}>{skill}</span>
}

export function ShiftDescription({ shift }: { shift: Shift }) {
  return <><ShiftType skill={shift.required_skill} />{', '}{shiftWhen(shift)}</>
}
