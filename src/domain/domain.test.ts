import { bucket } from './bucket'
import { describeChanges, findProblems } from './changes'
import { evaluate, matchesCondition, matchesRule } from './evaluate'
import type { Condition, Flag, FlagConfig, Rule, UserContext } from './types'

const user: UserContext = { id: 'user-1', email: 'Kim@Example.com', country: 'DE', plan: 'pro' }

const condition = (patch: Partial<Condition>): Condition => ({
  id: 'c',
  attribute: 'country',
  operator: 'is',
  values: ['DE'],
  ...patch,
})
const rule = (id: string, patch: Partial<Rule> = {}): Rule => ({
  id,
  name: id,
  rollout: 100,
  conditions: [condition({})],
  ...patch,
})
const config = (patch: Partial<FlagConfig> = {}): FlagConfig => ({
  enabled: true,
  rules: [],
  defaultRollout: 0,
  ...patch,
})
const flag = (production: FlagConfig): Flag => ({
  key: 'demo',
  name: 'Demo',
  description: '',
  environments: { development: config(), staging: config(), production },
})

describe('bucket', () => {
  it('always gives a user the same place', () => {
    expect(bucket('demo', 'user-1')).toBe(bucket('demo', 'user-1'))
  })

  it('spreads similar ids evenly', () => {
    const places = Array.from({ length: 20_000 }, (_, i) => bucket('demo', `user-${i}`))
    for (const limit of [10, 25, 50, 90]) {
      const share = (places.filter((place) => place < limit).length / places.length) * 100
      expect(Math.abs(share - limit)).toBeLessThan(1.5)
    }
  })

  it('orders users differently for each flag', () => {
    const ids = Array.from({ length: 5_000 }, (_, i) => `user-${i}`)
    const early = ids.filter((id) => bucket('first', id) < 10)
    const inBoth = early.filter((id) => bucket('second', id) < 10)
    expect(inBoth.length / early.length).toBeLessThan(0.2)
  })
})

describe('matching', () => {
  it('ignores case and surrounding spaces', () => {
    expect(
      matchesCondition(condition({ attribute: 'email', operator: 'endsWith', values: [' @EXAMPLE.com '] }), user),
    ).toBe(true)
  })

  it('compares with every operator', () => {
    expect(matchesCondition(condition({ values: ['AT', 'DE'] }), user)).toBe(true)
    expect(matchesCondition(condition({ operator: 'isNot', values: ['AT', 'DE'] }), user)).toBe(false)
    expect(matchesCondition(condition({ attribute: 'email', operator: 'contains', values: ['kim'] }), user)).toBe(true)
  })

  it('never matches an empty value or a rule without conditions', () => {
    expect(matchesCondition(condition({ operator: 'isNot', values: [] }), user)).toBe(false)
    expect(matchesCondition(condition({ operator: 'contains', values: [' '] }), user)).toBe(false)
    expect(matchesRule(rule('empty', { conditions: [] }), user)).toBe(false)
  })

  it('needs every condition of a rule', () => {
    const both = [condition({}), condition({ attribute: 'plan', values: ['free'] })]
    expect(matchesRule(rule('both', { conditions: both }), user)).toBe(false)
  })
})

describe('evaluate', () => {
  it('stays off when the flag is off, whatever the rules say', () => {
    expect(evaluate(flag(config({ enabled: false, rules: [rule('all')] })), 'production', user).on).toBe(false)
  })

  it('lets the first matching rule decide, even when it says no', () => {
    const result = evaluate(
      flag(config({ rules: [rule('blocked', { rollout: 0 }), rule('allowed')], defaultRollout: 100 })),
      'production',
      user,
    )
    expect(result.on).toBe(false)
    expect(result.rules.map((r) => r.outcome)).toEqual(['matched', 'not-reached'])
  })

  it('uses the default when no rule matches', () => {
    const rules = [rule('austria', { conditions: [condition({ values: ['AT'] })] })]
    const result = evaluate(flag(config({ rules, defaultRollout: 100 })), 'production', user)
    expect(result.on).toBe(true)
    expect(result.rules[0]?.outcome).toBe('no-match')
  })

  it('keeps users switched on when the rollout grows', () => {
    const isOn = (rollout: number, id: string) =>
      evaluate(flag(config({ defaultRollout: rollout })), 'production', { ...user, id }).on
    const ids = Array.from({ length: 500 }, (_, i) => `user-${i}`)
    expect(ids.filter((id) => isOn(20, id) && !isOn(40, id))).toEqual([])
  })
})

describe('describeChanges', () => {
  it('returns nothing for equal configurations', () => {
    expect(describeChanges(config({ rules: [rule('a')] }), config({ rules: [rule('a')] }))).toEqual([])
  })

  it('does not call an insertion a move', () => {
    const changes = describeChanges(
      config({ rules: [rule('a'), rule('b')] }),
      config({ rules: [rule('new'), rule('a'), rule('b')] }),
    )
    expect(changes).toHaveLength(1)
    expect(changes[0]).toContain('Added rule “new”')
  })

  it('reports moves, removals and rollout changes', () => {
    const before = config({ rules: [rule('a'), rule('b'), rule('c')] })
    const after = config({ enabled: false, rules: [rule('b', { rollout: 5 }), rule('a')] })
    expect(describeChanges(before, after)).toEqual([
      'Turned the flag off',
      'Removed rule “c”',
      'Changed “b” from 100% to 5%',
      'Changed the order of the rules',
    ])
  })
})

it('finds unfinished rules', () => {
  const rules = [rule('x', { name: ' ' }), rule('y', { conditions: [condition({ values: [] })] })]
  expect(findProblems(config({ rules }))).toEqual(['Rule 1 needs a name.', 'Rule “y” has a condition without a value.'])
})
