import { useState } from 'react'
import { evaluate, type RuleOutcome } from '../domain/evaluate'
import { ATTRIBUTES, type Environment, type Flag, type UserContext } from '../domain/types'

const OUTCOMES: Record<RuleOutcome, string> = {
  matched: 'Matched',
  'no-match': 'No match',
  'not-reached': 'Not checked',
}

interface Props {
  flag: Flag
  environment: Environment
}

/** Shows what one user would get, using the unsaved draft. */
export function UserTester({ flag, environment }: Props) {
  const [user, setUser] = useState<UserContext>({
    id: 'user-42',
    email: 'mina@shop.test',
    country: 'DE',
    plan: 'pro',
  })
  const result = evaluate(flag, environment, user)

  return (
    <section className="panel" aria-labelledby="tester-heading">
      <h2 id="tester-heading">Try it as a user</h2>
      <div className="tester-fields">
        {ATTRIBUTES.map((attribute) => (
          <label key={attribute}>
            {attribute}
            <input
              value={user[attribute]}
              onChange={(event) => setUser((current) => ({ ...current, [attribute]: event.target.value }))}
            />
          </label>
        ))}
      </div>
      <div role="status" aria-label="Result" className={result.on ? 'verdict on' : 'verdict'}>
        <strong>{result.on ? 'Gets the feature' : 'Does not get the feature'}</strong>
        <p>{result.reason}</p>
      </div>
      {result.rules.length > 0 && (
        <ol className="trace">
          {result.rules.map((rule) => (
            <li key={rule.id} className={rule.outcome}>
              <span>{rule.name || 'Unnamed rule'}</span>
              <span>{OUTCOMES[rule.outcome]}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
