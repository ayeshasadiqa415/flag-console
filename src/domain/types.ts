export const ENVIRONMENTS = ['development', 'staging', 'production'] as const
export type Environment = (typeof ENVIRONMENTS)[number]

export const ATTRIBUTES = ['id', 'email', 'country', 'plan'] as const
export type Attribute = (typeof ATTRIBUTES)[number]

export const OPERATORS = {
  is: 'is one of',
  isNot: 'is not one of',
  contains: 'contains',
  endsWith: 'ends with',
} as const
export type Operator = keyof typeof OPERATORS

export interface Condition {
  id: string
  attribute: Attribute
  operator: Operator
  /** A condition passes when any one of these values fits. */
  values: string[]
}

export interface Rule {
  id: string
  name: string
  /** Every condition has to pass for the rule to match. */
  conditions: Condition[]
  /** Share of matching users who get the feature, from 0 to 100. */
  rollout: number
}

export interface FlagConfig {
  enabled: boolean
  /** Checked from top to bottom. The first match decides. */
  rules: Rule[]
  /** Share of users who get the feature when no rule matches. */
  defaultRollout: number
}

export interface Flag {
  key: string
  name: string
  description: string
  environments: Record<Environment, FlagConfig>
}

export type UserContext = Record<Attribute, string>

export interface HistoryEntry {
  id: string
  at: string
  flagKey: string
  environment: Environment
  changes: string[]
  /** The configuration before the change, kept so it can be restored. */
  before: FlagConfig
}
