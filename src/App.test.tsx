import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router'
import { App } from './App'
import { createStore } from './store'

function open(path = '/') {
  const store = createStore()
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  )
  return { store, user: userEvent.setup() }
}
const production = (store: ReturnType<typeof createStore>, key: string) =>
  store.getState().flags.flags.find((flag) => flag.key === key)!.environments.production

afterEach(cleanup)

it('filters the list of flags', async () => {
  const { user } = open()
  await user.type(screen.getByRole('searchbox'), 'invoice')
  expect(screen.getByRole('link', { name: 'Invoice export' })).toBeTruthy()
  expect(screen.queryByRole('link', { name: 'Dark theme' })).toBeNull()
})

it('changes nothing until the draft is saved, then lets the change be undone', async () => {
  const { store, user } = open('/flags/new-checkout?env=production')
  await user.click(screen.getByRole('switch'))
  expect(screen.getByRole('status', { name: 'Result' }).textContent).toContain('Does not get the feature')
  expect(production(store, 'new-checkout').enabled).toBe(true)

  await user.click(screen.getByRole('button', { name: 'Save to production' }))
  expect(production(store, 'new-checkout').enabled).toBe(false)

  await user.click(screen.getByRole('link', { name: 'History' }))
  await user.click(screen.getByRole('button', { name: 'Go back to before this' }))
  expect(production(store, 'new-checkout').enabled).toBe(true)
  expect(store.getState().flags.history).toHaveLength(2)
})

it('blocks an unfinished rule and saves it once complete', async () => {
  const { store, user } = open('/flags/dark-theme')
  await user.click(screen.getByRole('button', { name: 'Add rule' }))
  const save = screen.getByRole<HTMLButtonElement>('button', { name: 'Save to production' })
  expect(save.disabled).toBe(true)

  await user.type(screen.getByLabelText('Name of rule 1'), 'Partners')
  await user.type(screen.getByLabelText('Values, separated by commas'), '@one.test, @two.test')
  expect(save.disabled).toBe(false)
  await user.click(save)
  expect(production(store, 'dark-theme').rules[0]?.conditions[0]?.values).toEqual(['@one.test', '@two.test'])
})

it('refuses a key that is already used', async () => {
  const { user } = open()
  await user.click(screen.getByRole('button', { name: 'New flag' }))
  await user.type(screen.getByLabelText('Name'), 'Dark Theme')
  expect(within(screen.getByRole('alert')).getByText('dark-theme')).toBeTruthy()
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Create flag' }).disabled).toBe(true)
})
