import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { HashRouter } from 'react-router'
import { App } from './App'
import { createPersistentStore } from './store'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={createPersistentStore()}>
      {/* Hash URLs work on static hosts that cannot rewrite paths. */}
      <HashRouter>
        <App />
      </HashRouter>
    </Provider>
  </StrictMode>,
)
