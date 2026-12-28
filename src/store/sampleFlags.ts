import type { Flag, FlagConfig } from '../domain/types'

const off: FlagConfig = { enabled: false, rules: [], defaultRollout: 0 }
const everyone: FlagConfig = { enabled: true, rules: [], defaultRollout: 100 }

export const sampleFlags: Flag[] = [
  {
    key: 'new-checkout',
    name: 'New checkout',
    description: 'One-page checkout that replaces the three-step version.',
    environments: {
      development: everyone,
      staging: everyone,
      production: {
        enabled: true,
        defaultRollout: 10,
        rules: [
          {
            id: 'rule-staff',
            name: 'Our own team',
            rollout: 100,
            conditions: [{ id: 'c-staff', attribute: 'email', operator: 'endsWith', values: ['@example.com'] }],
          },
          {
            id: 'rule-dach',
            name: 'Paid plans in DACH',
            rollout: 50,
            conditions: [
              { id: 'c-country', attribute: 'country', operator: 'is', values: ['DE', 'AT', 'CH'] },
              { id: 'c-plan', attribute: 'plan', operator: 'isNot', values: ['free'] },
            ],
          },
        ],
      },
    },
  },
  {
    key: 'invoice-export',
    name: 'Invoice export',
    description: 'Download invoices as CSV from the billing page.',
    environments: {
      development: everyone,
      staging: everyone,
      production: {
        enabled: true,
        defaultRollout: 0,
        rules: [
          {
            id: 'rule-enterprise',
            name: 'Enterprise plan',
            rollout: 100,
            conditions: [{ id: 'c-enterprise', attribute: 'plan', operator: 'is', values: ['enterprise'] }],
          },
        ],
      },
    },
  },
  {
    key: 'dark-theme',
    name: 'Dark theme',
    description: 'Lets people switch the interface to dark colours.',
    environments: { development: everyone, staging: everyone, production: everyone },
  },
  {
    key: 'smart-search',
    name: 'Smart search',
    description: 'Search that tolerates typing mistakes.',
    environments: {
      development: everyone,
      staging: { enabled: true, rules: [], defaultRollout: 50 },
      production: off,
    },
  },
  {
    key: 'weekly-digest',
    name: 'Weekly digest email',
    description: 'Monday summary of activity in the workspace.',
    environments: { development: everyone, staging: off, production: off },
  },
]
