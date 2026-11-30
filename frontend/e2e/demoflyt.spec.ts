import { expect, test, type Page } from '@playwright/test'

// Kjerneflytene fra README «Prøv demoflyten», kjørt mot faktisk backend
// med syntetiske data. Hver test starter en ny økt i en ny fane.

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function start(page: Page) {
  await page.goto('/')
  await expect(button(page, 'Registrer fravær')).toBeVisible()
}

async function simulateAbsence(page: Page) {
  await button(page, 'Registrer fravær').click()
  await expect(page.getByRole('radio').first()).toBeVisible()
  await button(page, 'Simuler fravær').click()
  await expect(page.getByRole('heading', { name: 'Sammenlign alternativer', exact: true })).toBeVisible()
}

async function search(page: Page, limit: '0' | '1') {
  await page.getByLabel('Søkegrense', { exact: true }).selectOption(limit)
  await button(page, 'Finn alternativer').click()
  await expect(page.locator('#result-title')).toBeVisible()
  await expect(button(page, 'Finn alternativer')).toBeEnabled()
}

/** Kandidatene i de rangerte kortene, i visningsrekkefølge. */
async function rankedCandidates(page: Page) {
  const titles = await page.locator('article.card').filter({ hasText: /Rang \d/ }).locator('h3').allTextContents()
  return titles.map(title => title.split(' · ')[0])
}

async function inspect(page: Page, person: string, kind = 'Direkte erstatter') {
  await page.getByRole('button', { name: new RegExp(`^Undersøk ${person}, ${kind},`) }).first().click()
  await expect(page.getByRole('heading', { name: 'Undersøk alternativ', exact: true })).toBeVisible()
}

async function swapDataset(page: Page, id: string) {
  await button(page, 'Datagrunnlag').click()
  await page.getByLabel('Nytt datasett', { exact: true }).selectOption(id)
  await button(page, 'Forhåndsvis endringer').click()
  await button(page, 'Last inn oppdaterte vaktdata').click()
  await expect(page.getByRole('heading', { name: 'Ukesoversikt', exact: true })).toBeVisible()
}

test('fravær og grense 0 gir hovedfasiten: P1 setter A02 først, P2 setter A03 først', async ({ page }) => {
  await start(page)
  await simulateAbsence(page)
  await expect(page.locator('.context')).toContainText('A01 på X')
  await search(page, '0')
  expect(await rankedCandidates(page)).toEqual(['A02', 'A03'])
  await expect(page.locator('article.card').filter({ hasText: 'A02 · Direkte erstatter' }).first()).toContainText('24 → 32 t')

  await page.getByRole('checkbox', { name: /^P2/ }).check()
  await expect(button(page, 'Finn alternativer')).toBeEnabled()
  await page.getByRole('checkbox', { name: /^P1/ }).uncheck()
  await expect(page.locator('#result-title')).toBeVisible()
  await expect.poll(() => rankedCandidates(page)).toEqual(['A03', 'A02'])
  await expect(page.locator('article.card').filter({ hasText: 'A03 · Direkte erstatter' }).first()).toContainText('32 → 40 t')

  // Siste aktive kriterium kan ikke slås av.
  await page.getByRole('checkbox', { name: /^P2/ }).click()
  await expect(page.getByRole('checkbox', { name: /^P2/ })).toBeChecked()
  await expect(page.getByRole('status')).toContainText('Minst ett P-kriterium må være aktivt.')
})

test('øvrige funn viser A05s hvileavvik og V01s uavklarte tilgjengelighet', async ({ page }) => {
  await start(page)
  await simulateAbsence(page)
  await search(page, '0')
  await page.getByText(/^Øvrige undersøkbare funn/).click()
  const others = page.locator('details').filter({ hasText: /^Øvrige undersøkbare funn/ })
  await expect(others.locator('article.card').filter({ hasText: 'A05' }).first()).toContainText('Regelavvik')
  await expect(others.locator('article.card').filter({ hasText: 'V01' }).first()).toContainText('Uavklart')
})

test('valg og tilbud endrer ikke vaktlisten, og tilbud kan ikke sendes to ganger', async ({ page }) => {
  await start(page)
  await simulateAbsence(page)
  await search(page, '0')
  await inspect(page, 'A03')
  await button(page, 'Velg alternativ').click()
  await expect(page.getByRole('heading', { name: 'Valg og tilbud', exact: true })).toBeVisible()
  await expect(page.locator('main')).toContainText('Valgt i økten. Vaktlisten er uendret.')

  await expect(button(page, 'Simuler aksept for A03')).toBeDisabled()
  await button(page, 'Simuler tilbud').click()
  await expect(button(page, 'Simuler tilbud')).toBeDisabled()
  await button(page, 'Simuler aksept for A03').click()
  await expect(page.locator('main')).toContainText('Full simulert aksept')

  // Ukesoversikten viser fortsatt X som udekket: valget innfører ingen tildeling.
  await button(page, 'Ukesoversikt').click()
  await expect(page.locator('article.shift').filter({ has: page.getByRole('heading', { name: 'X', exact: true }) })).toContainText('1 udekket')
})

test('datasettbytte beholder tidligere valg som historikk uten gjeldende aksept', async ({ page }) => {
  await start(page)
  await simulateAbsence(page)
  await search(page, '0')
  await inspect(page, 'A03')
  await button(page, 'Velg alternativ').click()
  await button(page, 'Simuler tilbud').click()
  await button(page, 'Simuler aksept for A03').click()

  await swapDataset(page, 'komplettert')
  await expect(page.getByRole('status')).toContainText('Kjør ny vurdering')
  await button(page, '3 Valg').click()
  await expect(page.locator('main')).toContainText('Ingen gjeldende valg')
  await page.getByText(/^Tidligere valg/).click()
  await expect(page.locator('details').filter({ hasText: /^Tidligere valg/ })).toContainText('hovedscenario')
})

test('én flytting: grense 0 har ingen valgbare, grense 1 dekker begge vakter med to aksepter', async ({ page }) => {
  await start(page)
  await swapDataset(page, 'en-flytting')
  await simulateAbsence(page)
  await search(page, '0')
  await expect(page.locator('main')).toContainText('Ingen komplette rangerte forslag på dette grunnlaget.')

  await search(page, '1')
  await inspect(page, 'B', 'Én flytting')
  await button(page, 'Velg alternativ').click()
  await button(page, 'Simuler tilbud').click()
  await button(page, 'Simuler aksept for B').click()
  await expect(page.locator('main')).not.toContainText('Full simulert aksept')
  await button(page, 'Simuler aksept for C').click()
  await expect(page.locator('main')).toContainText('Full simulert aksept')
})

test('ugyldig fraværsskjema gir koblede feltfeil og ingen simulering', async ({ page }) => {
  await start(page)
  await button(page, 'Registrer fravær').click()
  await page.getByLabel('Ansatt', { exact: true }).selectOption('')
  await button(page, 'Simuler fravær').click()
  await expect(page.getByLabel('Ansatt', { exact: true })).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByRole('link', { name: 'Velg en ansatt.' })).toBeVisible()
  await expect(page.locator('#form-errors')).toBeFocused()

  await page.getByLabel('Ansatt', { exact: true }).selectOption('A01')
  await page.getByLabel('Kalenderdager', { exact: true }).fill('0')
  await button(page, 'Simuler fravær').click()
  await expect(page.getByLabel('Kalenderdager', { exact: true })).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByRole('heading', { name: 'Registrer fravær', exact: true })).toBeVisible()
  await expect(page.locator('.context')).toContainText('Ingen simulerte fravær')
})

test('gjentatte klikk på søk gir ett gyldig resultat uten feil', async ({ page }) => {
  await start(page)
  await simulateAbsence(page)
  await page.getByLabel('Søkegrense', { exact: true }).selectOption('0')
  let requests = 0
  page.on('request', request => { if (request.url().includes('/api/evaluate')) requests++ })
  await button(page, 'Finn alternativer').dblclick()
  await expect(page.locator('#result-title')).toBeVisible()
  await expect(button(page, 'Finn alternativer')).toBeEnabled()
  expect(requests).toBe(1)
  expect(await rankedCandidates(page)).toEqual(['A02', 'A03'])
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('backend utilgjengelig gir norsk feil, og «Prøv igjen» laster grunnlaget', async ({ page }) => {
  await page.route('**/api/datasets', route => route.abort())
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('Får ikke kontakt med backend')
  await expect(page.locator('article.card')).toHaveCount(0)
  await page.unroute('**/api/datasets')
  await button(page, 'Prøv igjen').click()
  await expect(button(page, 'Registrer fravær')).toBeVisible()
})

test('360 px bredde gir ingen vannrett rulling gjennom flyten', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  const noHorizontalScroll = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
  await start(page)
  expect(await noHorizontalScroll()).toBe(true)
  await simulateAbsence(page)
  await search(page, '0')
  expect(await noHorizontalScroll()).toBe(true)
  await inspect(page, 'A02')
  expect(await noHorizontalScroll()).toBe(true)
  await button(page, 'Datagrunnlag').click()
  expect(await noHorizontalScroll()).toBe(true)
})

test('tastatur: hopplenke og fraværsinngang kan nås uten mus', async ({ page }) => {
  await start(page)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Hopp til innhold' })).toBeFocused()
  let reached = false
  for (let i = 0; i < 30 && !reached; i++) {
    await page.keyboard.press('Tab')
    reached = await button(page, 'Registrer fravær').evaluate(el => el === document.activeElement)
  }
  expect(reached).toBe(true)
  await page.keyboard.press('Enter')
  await expect(page.getByRole('heading', { name: 'Registrer fravær', level: 1 })).toBeFocused()
})
