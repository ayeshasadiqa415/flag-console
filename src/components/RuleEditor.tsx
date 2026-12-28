import { nanoid } from '@reduxjs/toolkit'
import { ATTRIBUTES, OPERATORS, type Attribute, type Condition, type Operator, type Rule } from '../domain/types'
import { RolloutInput } from './RolloutInput'
import { ValuesInput } from './ValuesInput'

interface Props {
  rule: Rule
  position: number
  onChange: (rule: Rule) => void
  onRemove: () => void
  /** Left out when the rule is already first. */
  onMoveUp?: () => void
  /** Left out when the rule is already last. */
  onMoveDown?: () => void
}

export function RuleEditor({ rule, position, onChange, onRemove, onMoveUp, onMoveDown }: Props) {
  const label = rule.name || `rule ${position}`

  const updateCondition = (id: string, patch: Partial<Condition>) =>
    onChange({ ...rule, conditions: rule.conditions.map((c) => (c.id === id ? { ...c, ...patch } : c)) })

  const addCondition = () =>
    onChange({
      ...rule,
      conditions: [...rule.conditions, { id: nanoid(), attribute: 'country', operator: 'is', values: [] }],
    })

  return (
    <li className="panel rule">
      <div className="rule-head">
        <input
          className="rule-name"
          aria-label={`Name of rule ${position}`}
          placeholder="Name this rule"
          value={rule.name}
          onChange={(event) => onChange({ ...rule, name: event.target.value })}
        />
        <button type="button" className="icon" aria-label={`Move ${label} up`} disabled={!onMoveUp} onClick={onMoveUp}>
          ↑
        </button>
        <button
          type="button"
          className="icon"
          aria-label={`Move ${label} down`}
          disabled={!onMoveDown}
          onClick={onMoveDown}
        >
          ↓
        </button>
        <button type="button" className="quiet" aria-label={`Remove ${label}`} onClick={onRemove}>
          Remove
        </button>
      </div>

      {rule.conditions.map((condition, index) => (
        <div className="condition" key={condition.id}>
          <span className="joiner">{index === 0 ? 'If' : 'and'}</span>
          <select
            aria-label="Attribute"
            value={condition.attribute}
            onChange={(event) => updateCondition(condition.id, { attribute: event.target.value as Attribute })}
          >
            {ATTRIBUTES.map((attribute) => (
              <option key={attribute}>{attribute}</option>
            ))}
          </select>
          <select
            aria-label="Comparison"
            value={condition.operator}
            onChange={(event) => updateCondition(condition.id, { operator: event.target.value as Operator })}
          >
            {Object.entries(OPERATORS).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
          </select>
          <ValuesInput values={condition.values} onChange={(values) => updateCondition(condition.id, { values })} />
          <button
            type="button"
            className="icon"
            aria-label={`Remove condition ${index + 1}`}
            disabled={rule.conditions.length === 1}
            onClick={() => onChange({ ...rule, conditions: rule.conditions.filter(({ id }) => id !== condition.id) })}
          >
            ×
          </button>
        </div>
      ))}

      <div className="rule-foot">
        <button type="button" className="quiet" onClick={addCondition}>
          Add condition
        </button>
        <RolloutInput label="Give it to" value={rule.rollout} onChange={(rollout) => onChange({ ...rule, rollout })} />
      </div>
    </li>
  )
}
