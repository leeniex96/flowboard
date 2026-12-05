/** Locks in the auth hardening and accessibility fixes. */
import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import Auth from '../components/Auth'
import { supabaseMock } from '../test/supabase-mock'
import { renderApp } from '../test/render'

const { auth } = supabaseMock

async function fill(user: ReturnType<typeof renderApp>['user'], email = 'sam@example.com', password = 'hunter2hunter2') {
  await user.type(screen.getByLabelText(/^Email Address/), email)
  const pw = screen.queryByLabelText(/^Password/)
  if (pw) await user.type(pw, password)
}

describe('Auth', () => {
  it('sets the page title', () => {
    renderApp(<Auth />)
    expect(document.title).toBe('Sign in – FlowBoard')
  })

  it('signs in with email and password', async () => {
    const { user } = renderApp(<Auth />)
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(auth.signInWithPassword).toHaveBeenCalledWith({ email: 'sam@example.com', password: 'hunter2hunter2' })
  })

  it('uses one generic message so sign-in cannot reveal whether an account exists', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { status: 400, message: 'User not found' } })
    const { user } = renderApp(<Auth />)
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Error: Invalid email or password.')
    expect(alert).not.toHaveTextContent(/not found/i)
  })

  it('tells the user to wait on rate limiting (429)', async () => {
    auth.signInWithPassword.mockResolvedValue({ error: { status: 429, message: 'rate' } })
    const { user } = renderApp(<Auth />)
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Too many attempts')
  })

  it('magic link: neutral success message, redirect to /app/', async () => {
    const { user } = renderApp(<Auth />)
    await user.click(screen.getByRole('button', { name: 'Magic link' }))
    expect(screen.queryByLabelText(/^Password/)).not.toBeInTheDocument()
    await fill(user)
    await user.click(screen.getByRole('button', { name: 'Send magic link' }))
    expect(await screen.findByText(/If that email can sign in/)).toBeInTheDocument()
    expect(auth.signInWithOtp).toHaveBeenCalledWith({
      email: 'sam@example.com',
      options: { emailRedirectTo: `${window.location.origin}/app/` },
    })
  })

  it('sign up: requires 8+ chars with a hint, new-password autocomplete and a /app/ redirect', async () => {
    const { user } = renderApp(<Auth />)
    await user.click(screen.getByRole('button', { name: 'Sign up' }))
    const pw = screen.getByLabelText(/^Password/)
    expect(pw).toHaveAttribute('minlength', '8')
    expect(pw).toHaveAttribute('autocomplete', 'new-password')
    expect(pw).toHaveAccessibleDescription('At least 8 characters.')
    await fill(user)
    await user.click(screen.getAllByRole('button', { name: 'Sign up' }).find((b) => b.getAttribute('type') === 'submit')!)
    expect(await screen.findByText(/Check your email to confirm/)).toBeInTheDocument()
    expect(auth.signUp).toHaveBeenCalledWith(
      expect.objectContaining({ options: { emailRedirectTo: `${window.location.origin}/app/` } }),
    )
  })

  it('exposes the mode switch as pressed-state buttons and sets autocomplete per mode', async () => {
    const { user } = renderApp(<Auth />)
    expect(screen.getByRole('group', { name: 'Sign-in method' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Password', pressed: true })).toBeInTheDocument()
    expect(screen.getByLabelText(/^Password/)).toHaveAttribute('autocomplete', 'current-password')
    expect(screen.getByLabelText(/^Email Address/)).toHaveAttribute('autocomplete', 'username')
    await user.click(screen.getByRole('button', { name: 'Magic link' }))
    expect(screen.getByRole('button', { name: 'Magic link', pressed: true })).toBeInTheDocument()
    expect(screen.getByLabelText(/^Email Address/)).toHaveAttribute('autocomplete', 'email')
  })

  it('does not disable the submit button while busy and ignores repeat clicks', async () => {
    let finish!: (v: unknown) => void
    auth.signInWithPassword.mockReturnValue(new Promise((r) => (finish = r)))
    const { user } = renderApp(<Auth />)
    await fill(user)
    const submit = screen.getByRole('button', { name: 'Sign in' })
    await user.click(submit)
    expect(submit).toHaveAttribute('aria-disabled', 'true')
    expect(submit).not.toBeDisabled()
    await user.click(submit)
    expect(auth.signInWithPassword).toHaveBeenCalledTimes(1)
    finish({ error: null })
  })

  it('renders as a <main> landmark with an <h1>', () => {
    renderApp(<Auth />)
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'FlowBoard' })).toBeInTheDocument()
  })
})
