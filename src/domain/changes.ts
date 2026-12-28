import { OPERATORS, type FlagConfig, type Rule } from './types'

export function describeConditions(rule: Rule): string {
  if (rule.conditions.length === 0) return 'no conditions'
  return rule.conditions
    .map((c) => `${c.attribute} ${OPERATORS[c.operator]} ${c.values.join(', ') || '(empty)'}`)
    .join(' and ')
}

/** Lists, in plain words, everything that differs between two configurations. */
export function describeChanges(before: FlagConfig, after: FlagConfig): string[] {
  const changes: string[] = []

  if (before.enabled !== after.enabled) changes.push(after.enabled ? 'Turned the flag on' : 'Turned the flag off')
  if (before.defaultRollout !== after.defaultRollout) {
    changes.push(`Changed the default rollout from ${before.defaultRollout}% to ${after.defaultRollout}%`)
  }

  const previous = new Map(before.rules.map((rule) => [rule.id, rule]))
  const remaining = new Set(after.rules.map((rule) => rule.id))

  for (const rule of before.rules) {
    if (!remaining.has(rule.id)) changes.push(`Removed rule “${rule.name}”`)
  }
  for (const rule of after.rules) {
    const old = previous.get(rule.id)
    if (!old) {
      changes.push(`Added rule “${rule.name}” at ${rule.rollout}%: ${describeConditions(rule)}`)
      continue
    }
    if (old.name !== rule.name) changes.push(`Renamed rule “${old.name}” to “${rule.name}”`)
    if (old.rollout !== rule.rollout) {
      changes.push(`Changed “${rule.name}” from ${old.rollout}% to ${rule.rollout}%`)
    }
    if (describeConditions(old) !== describeConditions(rule)) {
      changes.push(`Changed who “${rule.name}” targets: ${describeConditions(rule)}`)
    }
  }

  // Compare only the rules present on both sides, so adding or removing one is not reported as a move.
  const orderBefore = before.rules.filter((rule) => remaining.has(rule.id)).map((rule) => rule.id)
  const orderAfter = after.rules.filter((rule) => previous.has(rule.id)).map((rule) => rule.id)
  if (orderBefore.join() !== orderAfter.join()) changes.push('Changed the order of the rules')

  return changes
}

/** Returns the problems that have to be fixed before a configuration can be saved. */
export function findProblems(config: FlagConfig): string[] {
  const problems: string[] = []
  config.rules.forEach((rule, index) => {
    const label = rule.name.trim() ? `Rule “${rule.name}”` : `Rule ${index + 1}`
    if (!rule.name.trim()) problems.push(`${label} needs a name.`)
    if (rule.conditions.length === 0) problems.push(`${label} needs at least one condition.`)
    if (rule.conditions.some((c) => c.values.every((value) => !value.trim()))) {
      problems.push(`${label} has a condition without a value.`)
    }
  })
  return problems
}

export function audienceSummary(config: FlagConfig): string {
  if (!config.enabled) return 'Off'
  const rules = config.rules.length
  if (rules === 0) return config.defaultRollout === 100 ? 'Everyone' : `${config.defaultRollout}% of users`
  return `${rules} ${rules === 1 ? 'rule' : 'rules'}, then ${config.defaultRollout}%`
}
