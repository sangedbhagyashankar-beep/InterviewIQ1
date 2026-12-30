import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { api } from '../api'
import ProtectedRoute from '../components/ProtectedRoute'
import Auth from '../pages/Auth'
import { renderWithApp } from './render'

const fill = async (user) => {
  await user.type(screen.getByPlaceholderText('Email'), 'asha@example.com')
  await user.type(screen.getByPlaceholderText(/Password/), 'password123')
}

describe('sign in', () => {
  it('stores the user after registering', async () => {
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: { name: 'Asha', credits: 100 } })
    const user = userEvent.setup()
    const { store } = renderWithApp(<Auth />)

    await user.click(screen.getByRole('button', { name: /create an account/i }))
    await user.type(screen.getByPlaceholderText('Name'), 'Asha')
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Register' }))

    expect(post).toHaveBeenCalledWith('/auth/register', { name: 'Asha', email: 'asha@example.com', password: 'password123' })
    expect(store.getState().user.userData.name).toBe('Asha')
  })

  it('shows the server message when sign in fails', async () => {
    vi.spyOn(api, 'post').mockRejectedValue({ response: { data: { message: 'Wrong email or password' } } })
    const user = userEvent.setup()
    renderWithApp(<Auth />)

    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password')
  })
})

describe('protected pages', () => {
  const routes = (
    <Routes>
      <Route path='/history' element={<ProtectedRoute>Private page</ProtectedRoute>} />
      <Route path='/auth' element='Sign in page' />
    </Routes>
  )

  it('sends a signed-out visitor to sign in', () => {
    renderWithApp(routes, { user: null, route: '/history' })
    expect(screen.getByText('Sign in page')).toBeInTheDocument()
  })

  it('waits for the session check before deciding', () => {
    renderWithApp(routes, { route: '/history' })
    expect(screen.getByText('Loading...')).toBeInTheDocument()
  })

  it('shows the page to a signed-in user', () => {
    renderWithApp(routes, { user: { name: 'Asha' }, route: '/history' })
    expect(screen.getByText('Private page')).toBeInTheDocument()
  })
})
