import { bucket } from './bucket'
import type { Condition, Environment, Flag, Rule, UserContext } from './types'

export type RuleOutcome = 'matched' | 'no-match' | 'not-reached'

export interface Evaluation {
  on: boolean
  reason: string
  /** What happened to each rule, in order. */
  rules: { id: string; name: string; outcome: RuleOutcome }[]
  /** The user's fixed position on the rollout scale. Null when it was not needed. */
  bucket: number | null
}

const normalise = (text: string) => text.trim().toLowerCase()

export function matchesCondition(condition: Condition, user: UserContext): boolean {
  const actual = normalise(user[condition.attribute])
  const expected = condition.values.map(normalise).filter(Boolean)
  if (expected.length === 0) return false

  switch (condition.operator) {
    case 'is':
      return expected.includes(actual)
    case 'isNot':
      return !expected.includes(actual)
    case 'contains':
      return expected.some((value) => actual.includes(value))
    case 'endsWith':
      return expected.some((value) => actual.endsWith(value))
  }
}

/** A rule without conditions matches nobody, so a half-finished rule cannot switch a feature on. */
export function matchesRule(rule: Rule, user: UserContext): boolean {
  return rule.conditions.length > 0 && rule.conditions.every((c) => matchesCondition(c, user))
}

export function evaluate(flag: Flag, environment: Environment, user: UserContext): Evaluation {
  const config = flag.environments[environment]
  const skipped = config.rules.map(({ id, name }) => ({ id, name, outcome: 'not-reached' as const }))

  if (!config.enabled) {
    return { on: false, reason: `The flag is off in ${environment}.`, rules: skipped, bucket: null }
  }
  if (!user.id.trim()) {
    return { on: false, reason: 'A user id is needed to place the user.', rules: skipped, bucket: null }
  }

  const matchIndex = config.rules.findIndex((rule) => matchesRule(rule, user))
  const rules = config.rules.map(({ id, name }, index) => {
    let outcome: RuleOutcome = 'no-match'
    if (index === matchIndex) outcome = 'matched'
    else if (matchIndex !== -1 && index > matchIndex) outcome = 'not-reached'
    return { id, name, outcome }
  })

  const match = config.rules[matchIndex]
  const rollout = match ? match.rollout : config.defaultRollout
  const position = bucket(flag.key, user.id.trim())
  const on = position < rollout
  const source = match ? `Rule “${match.name}” matched` : 'No rule matched, so the default applies'
  const comparison = on ? 'inside' : 'outside'

  return {
    on,
    reason: `${source}. The user sits at ${position.toFixed(2)}, ${comparison} the ${rollout}% rollout.`,
    rules,
    bucket: position,
  }
}
