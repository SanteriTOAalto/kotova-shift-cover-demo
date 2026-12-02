import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { LanguageProvider } from './i18n/LanguageContext'

const renderApp = () =>
  render(
    <LanguageProvider>
      <App />
    </LanguageProvider>,
  )

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
})

describe('App UI', () => {
  it('rejects a wrong password', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.type(screen.getByLabelText('Sähköposti'), 'demo@demo.fi')
    await user.type(screen.getByLabelText('Salasana'), 'väärä')
    await user.click(screen.getByRole('button', { name: 'Kirjaudu' }))

    expect(screen.getByText('Väärä sähköposti tai salasana.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Siivoajat' })).not.toBeInTheDocument()
  })

  it('logs in with the demo account and shows the day view', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.type(screen.getByLabelText('Sähköposti'), 'demo@demo.fi')
    await user.type(screen.getByLabelText('Salasana'), 'demo')
    await user.click(screen.getByRole('button', { name: 'Kirjaudu' }))

    expect(screen.getByRole('heading', { name: 'Siivoajat' })).toBeInTheDocument()
    expect(screen.getByText('Siivoaja1')).toBeInTheDocument()
  })

  it('marks a cleaner absent and shows uncovered suggestions', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.type(screen.getByLabelText('Sähköposti'), 'demo@demo.fi')
    await user.type(screen.getByLabelText('Salasana'), 'demo')
    await user.click(screen.getByRole('button', { name: 'Kirjaudu' }))

    const cleanerCard = screen.getByText('Siivoaja1').closest('section')
    expect(cleanerCard).not.toBeNull()
    await user.click(within(cleanerCard as HTMLElement).getByRole('button', { name: 'Merkitse poissaolevaksi' }))

    expect(screen.getByRole('heading', { name: /Kattamattomat vuorot \(3\)/ })).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Vahvista sijainen' }).length).toBeGreaterThan(0)
    // Soft only: Siivoaja3 stays assignable for Kamppi despite the Helsinki→Espoo travel warning.
    expect(screen.getByText(/Tiukka siirtymä: 30 min \(Helsinki → Espoo\)/)).toBeInTheDocument()
    // Soft only: Siivoaja8 stays assignable for Kamppi without the site key.
    expect(screen.getByText(/Ei vakio kohde \(Kamppi Keskus\)/)).toBeInTheDocument()
  })

  it('lets the user pick a substitute from a select and confirm', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.type(screen.getByLabelText('Sähköposti'), 'demo@demo.fi')
    await user.type(screen.getByLabelText('Salasana'), 'demo')
    await user.click(screen.getByRole('button', { name: 'Kirjaudu' }))

    const card = screen.getByRole('heading', { name: 'Siivoaja1' }).closest('section') as HTMLElement
    await user.click(within(card).getByRole('button', { name: 'Merkitse poissaolevaksi' }))

    // Forum 13:30–15:00 → pick Siivoaja4 from the select (not only the best)
    const forumRow = within(card).getByText('Forum').closest('li') as HTMLElement
    const select = within(forumRow).getByLabelText('Valitse sijainen')
    await user.selectOptions(select, 'siivoaja4')
    await user.click(within(forumRow).getByRole('button', { name: 'Vahvista' }))

    expect(within(card).queryByText('Forum')).not.toBeInTheDocument()
    const siivoaja4Card = screen.getByRole('heading', { name: 'Siivoaja4' }).closest('section') as HTMLElement
    expect(within(siivoaja4Card).getByText(/Sijainen \(alun perin Siivoaja1\)/)).toBeInTheDocument()
  })

  it('disables assign when no suitable substitute exists', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.type(screen.getByLabelText('Sähköposti'), 'demo@demo.fi')
    await user.type(screen.getByLabelText('Salasana'), 'demo')
    await user.click(screen.getByRole('button', { name: 'Kirjaudu' }))

    const card = screen.getByRole('heading', { name: 'Siivoaja5' }).closest('section') as HTMLElement
    await user.click(within(card).getByRole('button', { name: 'Merkitse poissaolevaksi' }))

    const unavailable = within(card).getByRole('button', { name: 'Ei sopivaa sijaista' })
    expect(unavailable).toBeDisabled()
  })

  it('offers move-later when Flamingo has no cover, then unlocks a substitute', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.type(screen.getByLabelText('Sähköposti'), 'demo@demo.fi')
    await user.type(screen.getByLabelText('Salasana'), 'demo')
    await user.click(screen.getByRole('button', { name: 'Kirjaudu' }))

    const card = screen.getByRole('heading', { name: 'Siivoaja5' }).closest('section') as HTMLElement
    await user.click(within(card).getByRole('button', { name: 'Merkitse poissaolevaksi' }))

    const flamingoPanel = screen.getByRole('heading', { name: /Flamingo/ }).closest('article') as HTMLElement
    expect(within(flamingoPanel).getByText(/Ei sopivaa sijaista/)).toBeInTheDocument()
    expect(within(flamingoPanel).getByText(/tunteja jäljellä/)).toBeInTheDocument()

    // 11:30 → 15:30 clears Jumbo overlap for Siivoaja6
    for (let i = 0; i < 4; i++) {
      await user.click(within(flamingoPanel).getByRole('button', { name: /Siirrä myöhemmäksi/ }))
    }

    expect(within(flamingoPanel).getByText(/alun perin Siivoaja5/)).toHaveTextContent('15:30–19:00')
    expect(within(flamingoPanel).getAllByRole('button', { name: 'Vahvista sijainen' }).length).toBeGreaterThan(0)
    expect(within(flamingoPanel).getByText('Siivoaja6')).toBeInTheDocument()
    expect(within(flamingoPanel).getAllByText(/Ei vakio kohde \(Flamingo\)/).length).toBeGreaterThan(0)
  })

  it('toggles the UI language to English', async () => {
    const user = userEvent.setup()
    renderApp()

    await user.click(screen.getByRole('button', { name: 'Switch to English' }))
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })
})
