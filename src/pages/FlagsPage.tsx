import { useState } from 'react'
import { Link } from 'react-router'
import { NewFlagForm } from '../components/NewFlagForm'
import { audienceSummary } from '../domain/changes'
import { ENVIRONMENTS } from '../domain/types'
import { useAppSelector } from '../store'

export function FlagsPage() {
  const flags = useAppSelector((state) => state.flags.flags)
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)

  const needle = query.trim().toLowerCase()
  const visible = flags.filter((flag) => `${flag.name} ${flag.key} ${flag.description}`.toLowerCase().includes(needle))

  return (
    <>
      <div className="page-head">
        <h1>Flags</h1>
        <input
          type="search"
          aria-label="Search flags"
          placeholder="Search flags"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <button type="button" className="primary" onClick={() => setCreating(true)} disabled={creating}>
          New flag
        </button>
      </div>

      {creating && <NewFlagForm onClose={() => setCreating(false)} />}

      {visible.length === 0 ? (
        <p className="empty">No flag matches “{query}”.</p>
      ) : (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Flag</th>
                {ENVIRONMENTS.map((environment) => (
                  <th scope="col" key={environment}>
                    {environment}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((flag) => (
                <tr key={flag.key}>
                  <th scope="row">
                    <Link to={`/flags/${flag.key}`}>{flag.name}</Link>
                    <span className="muted">{flag.description}</span>
                  </th>
                  {ENVIRONMENTS.map((environment) => {
                    const config = flag.environments[environment]
                    return (
                      <td key={environment}>
                        <Link
                          className={config.enabled ? 'state on' : 'state'}
                          to={`/flags/${flag.key}?env=${environment}`}
                          aria-label={`${flag.name} in ${environment}: ${audienceSummary(config)}`}
                        >
                          {audienceSummary(config)}
                        </Link>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  )
}
