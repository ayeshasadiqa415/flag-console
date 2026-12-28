import { createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'
import { describeChanges } from '../domain/changes'
import { ENVIRONMENTS, type Environment, type Flag, type FlagConfig, type HistoryEntry } from '../domain/types'
import { sampleFlags } from './sampleFlags'

export interface FlagsState {
  flags: Flag[]
  /** Newest first. */
  history: HistoryEntry[]
}

const HISTORY_LIMIT = 200

export const initialFlagsState: FlagsState = { flags: sampleFlags, history: [] }

interface ConfigSaved {
  key: string
  environment: Environment
  config: FlagConfig
  id: string
  at: string
}

const flagsSlice = createSlice({
  name: 'flags',
  initialState: initialFlagsState,
  reducers: {
    flagCreated(state, { payload }: PayloadAction<Pick<Flag, 'key' | 'name' | 'description'>>) {
      if (state.flags.some((flag) => flag.key === payload.key)) return
      const [development, staging, production] = ENVIRONMENTS.map((): FlagConfig => ({
        enabled: false,
        rules: [],
        defaultRollout: 100,
      })) as [FlagConfig, FlagConfig, FlagConfig]
      state.flags.unshift({ ...payload, environments: { development, staging, production } })
    },

    /** The only way to change a configuration, so every change ends up in the history. */
    configSaved: {
      prepare: (change: Pick<ConfigSaved, 'key' | 'environment' | 'config'>) => ({
        payload: { ...change, id: nanoid(), at: new Date().toISOString() },
      }),
      reducer(state, { payload }: PayloadAction<ConfigSaved>) {
        const flag = state.flags.find((candidate) => candidate.key === payload.key)
        if (!flag) return
        const before = flag.environments[payload.environment]
        const changes = describeChanges(before, payload.config)
        if (changes.length === 0) return

        flag.environments[payload.environment] = payload.config
        state.history.unshift({
          id: payload.id,
          at: payload.at,
          flagKey: payload.key,
          environment: payload.environment,
          changes,
          before,
        })
        state.history.splice(HISTORY_LIMIT)
      },
    },
  },
})

export const { flagCreated, configSaved } = flagsSlice.actions
export default flagsSlice.reducer
