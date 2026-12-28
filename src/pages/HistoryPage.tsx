import { Link } from 'react-router'
import { describeChanges } from '../domain/changes'
import { useAppDispatch, useAppSelector } from '../store'
import { configSaved } from '../store/flagsSlice'

const formatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' })

export function HistoryPage() {
  const dispatch = useAppDispatch()
  const { flags, history } = useAppSelector((state) => state.flags)

  return (
    <>
      <div className="page-head">
        <h1>History</h1>
      </div>
      {history.length === 0 ? (
        <p className="empty">
          Changes you save will be listed here, and you can undo any of them. <Link to="/">Go to all flags</Link>
        </p>
      ) : (
        <ol className="history">
          {history.map((entry) => {
            const flag = flags.find((candidate) => candidate.key === entry.flagKey)
            const current = flag?.environments[entry.environment]
            const restorable = current && describeChanges(current, entry.before).length > 0
            return (
              <li key={entry.id} className="panel">
                <div>
                  <h2>
                    <Link to={`/flags/${entry.flagKey}?env=${entry.environment}`}>{flag?.name ?? entry.flagKey}</Link>{' '}
                    in {entry.environment}
                  </h2>
                  <time className="muted" dateTime={entry.at}>
                    {formatter.format(new Date(entry.at))}
                  </time>
                  <ul className="changes">
                    {entry.changes.map((change) => (
                      <li key={change}>{change}</li>
                    ))}
                  </ul>
                </div>
                <button
                  type="button"
                  disabled={!restorable}
                  onClick={() =>
                    dispatch(configSaved({ key: entry.flagKey, environment: entry.environment, config: entry.before }))
                  }
                >
                  {restorable ? 'Go back to before this' : 'Already as before'}
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </>
  )
}
