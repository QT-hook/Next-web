import type {
  ContributionCalendar,
  ContributionDay,
} from "@/lib/contribution-types"
import { isIsoDate } from "@/lib/iso-date"

const dayMs = 24 * 60 * 60 * 1000

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0
}

function isDay(value: unknown): value is ContributionDay {
  return (
    typeof value === "object" &&
    value !== null &&
    "date" in value &&
    isIsoDate(value.date) &&
    "count" in value &&
    isNonNegativeInteger(value.count) &&
    "level" in value &&
    (value.level === 0 ||
      value.level === 1 ||
      value.level === 2 ||
      value.level === 3 ||
      value.level === 4)
  )
}

export function validateCalendar(
  value: unknown,
  source: ContributionCalendar["source"]
): ContributionCalendar | null {
  if (
    typeof value !== "object" ||
    !value ||
    !("days" in value) ||
    !("total" in value)
  )
    return null

  const { days, total } = value
  if (!Array.isArray(days) || !days.length || !isNonNegativeInteger(total))
    return null
  if (!days.every(isDay)) return null

  // The grid derives weekdays and columns from each day's index.
  const start = Date.parse(days[0].date)
  if (
    !days.every(({ date }, index) => Date.parse(date) === start + index * dayMs)
  )
    return null

  const updatedAt =
    source === "snapshot" &&
    "updatedAt" in value &&
    typeof value.updatedAt === "string"
      ? value.updatedAt.slice(0, 10)
      : undefined
  return {
    source,
    days,
    total,
    updatedAt: isIsoDate(updatedAt) ? updatedAt : undefined,
  }
}
