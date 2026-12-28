import { Link, useParams, useSearchParams } from 'react-router'
import { ConfigEditor } from '../components/ConfigEditor'
import { ENVIRONMENTS, type Environment } from '../domain/types'
import { useAppSelector } from '../store'

const isEnvironment = (value: string | null): value is Environment => ENVIRONMENTS.some((name) => name === value)

export function FlagPage() {
  const { key } = useParams()
  const [params, setParams] = useSearchParams()
  const flag = useAppSelector((state) => state.flags.flags.find((candidate) => candidate.key === key))
  const requested = params.get('env')
  const environment = isEnvironment(requested) ? requested : 'production'

  if (!flag) {
    return (
      <p>
        There is no flag called “{key}”. <Link to="/">Go to all flags</Link>
      </p>
    )
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{flag.name}</h1>
          <p className="muted">
            {flag.description} <code>{flag.key}</code>
          </p>
        </div>
        <div className="segments" role="group" aria-label="Environment">
          {ENVIRONMENTS.map((name) => (
            <button
              type="button"
              key={name}
              aria-pressed={name === environment}
              onClick={() => setParams({ env: name }, { replace: true })}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {/* The key resets the draft whenever another configuration is opened. */}
      <ConfigEditor key={`${flag.key}/${environment}`} flag={flag} environment={environment} />
    </>
  )
}
