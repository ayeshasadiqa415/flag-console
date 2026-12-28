import { Link, NavLink, Route, Routes } from 'react-router'
import { FlagPage } from './pages/FlagPage'
import { FlagsPage } from './pages/FlagsPage'
import { HistoryPage } from './pages/HistoryPage'

export function App() {
  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          Flag Console
        </Link>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Flags
          </NavLink>
          <NavLink to="/history">History</NavLink>
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<FlagsPage />} />
          <Route path="/flags/:key" element={<FlagPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route
            path="*"
            element={
              <p>
                This page does not exist. <Link to="/">Go to all flags</Link>
              </p>
            }
          />
        </Routes>
      </main>
    </>
  )
}
