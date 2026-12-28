import { useMemo, useState } from 'react'
import { nanoid } from '@reduxjs/toolkit'
import { describeChanges, findProblems } from '../domain/changes'
import type { Environment, Flag, FlagConfig, Rule } from '../domain/types'
import { useAppDispatch } from '../store'
import { configSaved } from '../store/flagsSlice'
import { RolloutInput } from './RolloutInput'
import { RuleEditor } from './RuleEditor'
import { UserTester } from './UserTester'

interface Props {
  flag: Flag
  environment: Environment
}

export function ConfigEditor({ flag, environment }: Props) {
  const dispatch = useAppDispatch()
  const saved = flag.environments[environment]
  const [draft, setDraft] = useState<FlagConfig>(saved)

  const changes = useMemo(() => describeChanges(saved, draft), [saved, draft])
  const problems = useMemo(() => findProblems(draft), [draft])
  const draftFlag = useMemo(
    () => ({ ...flag, environments: { ...flag.environments, [environment]: draft } }),
    [flag, environment, draft],
  )

  const update = (patch: Partial<FlagConfig>) => setDraft((current) => ({ ...current, ...patch }))
  const updateRule = (next: Rule) => update({ rules: draft.rules.map((rule) => (rule.id === next.id ? next : rule)) })

  function moveRule(index: number, step: -1 | 1) {
    const rules = [...draft.rules]
    const [rule] = rules.splice(index, 1)
    if (!rule) return
    rules.splice(index + step, 0, rule)
    update({ rules })
  }

  function addRule() {
    const rule: Rule = {
      id: nanoid(),
      name: '',
      rollout: 100,
      conditions: [{ id: nanoid(), attribute: 'email', operator: 'endsWith', values: [] }],
    }
    update({ rules: [...draft.rules, rule] })
  }

  return (
    <div className="editor">
      <div className="editor-main">
        <label className="switch panel">
          <input
            type="checkbox"
            role="switch"
            checked={draft.enabled}
            onChange={(event) => update({ enabled: event.target.checked })}
          />
          <span>
            <strong>{draft.enabled ? 'On' : 'Off'}</strong> in {environment}
          </span>
        </label>

        <section aria-labelledby="rules-heading" className={draft.enabled ? '' : 'dimmed'}>
          <h2 id="rules-heading">Who gets it</h2>
          <p className="muted">Rules are checked from the top. The first one that matches a user decides.</p>

          <ol className="rules">
            {draft.rules.map((rule, index) => (
              <RuleEditor
                key={rule.id}
                rule={rule}
                position={index + 1}
                onChange={updateRule}
                onRemove={() => update({ rules: draft.rules.filter(({ id }) => id !== rule.id) })}
                onMoveUp={index > 0 ? () => moveRule(index, -1) : undefined}
                onMoveDown={index < draft.rules.length - 1 ? () => moveRule(index, 1) : undefined}
              />
            ))}
          </ol>
          <button type="button" onClick={addRule}>
            Add rule
          </button>

          <div className="panel fallback">
            <h3>Everyone else</h3>
            <RolloutInput
              label="Default rollout"
              value={draft.defaultRollout}
              onChange={(defaultRollout) => update({ defaultRollout })}
            />
          </div>
        </section>
      </div>

      <aside className="editor-side">
        <UserTester flag={draftFlag} environment={environment} />

        <section className="panel" aria-labelledby="review-heading">
          <h2 id="review-heading">Unsaved changes</h2>
          {changes.length === 0 ? (
            <p className="muted">Nothing to save.</p>
          ) : (
            <>
              <ul className="changes">
                {changes.map((change) => (
                  <li key={change}>{change}</li>
                ))}
              </ul>
              {problems.length > 0 && (
                <ul className="error" role="alert">
                  {problems.map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              )}
              <div className="actions">
                <button
                  type="button"
                  className="primary"
                  disabled={problems.length > 0}
                  onClick={() => dispatch(configSaved({ key: flag.key, environment, config: draft }))}
                >
                  Save to {environment}
                </button>
                <button type="button" onClick={() => setDraft(saved)}>
                  Discard
                </button>
              </div>
            </>
          )}
        </section>
      </aside>
    </div>
  )
}
