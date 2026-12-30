import { render } from '@testing-library/react'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { createStore } from '../redux/store'
import { setUserData } from '../redux/userSlice'

export function renderWithApp(ui, { user, route = '/' } = {}) {
  const store = createStore()
  if (user !== undefined) store.dispatch(setUserData(user))
  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </Provider>,
    ),
  }
}
