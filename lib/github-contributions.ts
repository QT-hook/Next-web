import "server-only"

import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { cache } from "react"

import type {
  ContributionCalendar,
  ContributionDay,
} from "@/lib/contribution-types"

export const githubUsername = process.env.GITHUB_USERNAME?.trim() || "QT-hook"
const levels = new Map<string, ContributionDay["level"]>([
  ["NONE", 0],
  ["FIRST_QUARTILE", 1],
  ["SECOND_QUARTILE", 2],
  ["THIRD_QUARTILE", 3],
  ["FOURTH_QUARTILE", 4],
])
const query = `query Calendar($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar { totalContributions weeks { contributionDays { date contributionCount contributionLevel } } } } } }`

type ProviderDay = {
  date: string
  contributionCount: number
  contributionLevel: string
}
type ApiResult = {
  data?: {
    user?: {
      contributionsCollection: {
        contributionCalendar: {
          totalContributions: number
          weeks: { contributionDays: ProviderDay[] }[]
        }
      }
    }
  }
  errors?: unknown[]
}

function validDay(day: ContributionDay) {
  return (
    day &&
    /^\d{4}-\d{2}-\d{2}$/.test(day.date) &&
    Number.isInteger(day.count) &&
    day.count >= 0 &&
    [0, 1, 2, 3, 4].includes(day.level)
  )
}

export const getContributions = cache(
  async (): Promise<ContributionCalendar | null> => {
    const tokens = [
      ...new Set(
        [process.env.GITHUB_TOKENS, process.env.GITHUB_TOKEN]
          .flatMap((value) => value?.split(/[\s,;]+/) ?? [])
          .map((value) => value.trim())
          .filter(Boolean)
      ),
    ]
    const signal = AbortSignal.timeout(5000)
    for (const token of tokens.slice(0, 3)) {
      try {
        const response = await fetch("https://api.github.com/graphql", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ query, variables: { login: githubUsername } }),
          next: { revalidate: 3600 },
          signal,
        })
        if (!response.ok) continue
        const result = (await response.json()) as ApiResult
        const calendar =
          result.data?.user?.contributionsCollection.contributionCalendar
        if (result.errors?.length || !calendar) continue
        const days = calendar.weeks.flatMap((week) =>
          week.contributionDays.map((day): ContributionDay => ({
            date: day.date,
            count: day.contributionCount,
            level: levels.get(day.contributionLevel) ?? 0,
          }))
        )
        if (days.length && days.every(validDay))
          return { source: "github", days, total: calendar.totalContributions }
      } catch {
        if (signal.aborted) break
      }
    }
    try {
      const snapshot = JSON.parse(
        await readFile(resolve("data/github-contributions.json"), "utf8")
      ) as ContributionCalendar
      if (
        snapshot.days?.length &&
        snapshot.days.every(validDay) &&
        Number.isInteger(snapshot.total) &&
        snapshot.total >= 0
      )
        return { ...snapshot, source: "snapshot" }
    } catch {
      /* No verified snapshot is available. */
    }
    return null
  }
)
