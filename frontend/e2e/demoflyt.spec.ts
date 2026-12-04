import { expect, test, type Page } from '@playwright/test'
import { addDays, fullDay, localDay, midnight } from '../src/calendarDates'

// Kjerneflytene fra README «Prøv demoflyten», kjørt mot faktisk backend
// med syntetiske data. Hver test starter en ny økt i en ny fane.

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })

async function openMenu(page: Page) {
  const menu = page.locator('.mobile-menu > summary')
  if (await menu.isVisible()) await menu.click()
}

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
  const settings = page.locator('details:not([open]) > summary').filter({ hasText: 'Søkeinnstillinger' })
  if (await settings.isVisible()) await settings.click()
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
  await openMenu(page)
  await button(page, 'Datagrunnlag').click()
  await page.getByLabel('Nytt datasett', { exact: true }).selectOption(id)
  await button(page, 'Forhåndsvis endringer').click()
  await button(page, 'Last inn oppdaterte vaktdata').click()
  await expect(page.getByRole('heading', { name: 'Ukesoversikt', exact: true })).toBeVisible()
}

test('fravær og grense 0 gir hovedfasiten: P1 setter A02 først, P2 setter A03 først', async ({ page }) => {
  await start(page)
  await swapDataset(page, 'hovedscenario')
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
  await swapDataset(page, 'hovedscenario')
  await simulateAbsence(page)
  await search(page, '0')
  await page.getByText(/^Øvrige undersøkbare funn/).click()
  const others = page.locator('details').filter({ hasText: /^Øvrige undersøkbare funn/ })
  await expect(others.locator('article.card').filter({ hasText: 'A05' }).first()).toContainText('Regelavvik')
  await expect(others.locator('article.card').filter({ hasText: 'V01' }).first()).toContainText('Uavklart')
})

test('valg og tilbud endrer ikke vaktlisten, og tilbud kan ikke sendes to ganger', async ({ page }) => {
  await start(page)
  await swapDataset(page, 'hovedscenario')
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
  await expect(page.locator('article.calendar-shift[data-shift-id="X"]').filter({ visible: true })).toContainText('1 udekket')
})

test('datasettbytte beholder tidligere valg som historikk uten gjeldende aksept', async ({ page }) => {
  await start(page)
  await swapDataset(page, 'hovedscenario')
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
  await swapDataset(page, 'hovedscenario')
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
  await swapDataset(page, 'hovedscenario')
  expect(await noHorizontalScroll()).toBe(true)
  await simulateAbsence(page)
  await search(page, '0')
  expect(await noHorizontalScroll()).toBe(true)
  await inspect(page, 'A02')
  expect(await noHorizontalScroll()).toBe(true)
  await openMenu(page)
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


async function fjordglottWeek(page: Page) {
  const reply = await page.request.get('/api/datasets/fjordglott/state')
  expect(reply.ok()).toBe(true)
  const source = await reply.json()
  const monday = localDay(source.week_start)
  const wednesday = addDays(monday, 2)
  return { monday, wednesday, thursday: addDays(monday, 3), sourceVersion: source.dataset.version,
    dayShift: `${wednesday}-drift-dag`, techShift: `${wednesday}-teknisk` }
}

async function openCalendarShift(page: Page, shiftId: string) {
  const calendar = page.getByRole('region', { name: 'Vaktkalender' })
  const shiftPicker = calendar.getByLabel('Velg vakt', { exact: true })
  if (await shiftPicker.isVisible()) await shiftPicker.selectOption(shiftId)
  const shift = calendar.locator(`article[data-shift-id="${shiftId}"]`).filter({ visible: true })
  await shift.getByRole('button', { name: /^Åpne fravær/ }).click()
  await expect(page.getByRole('region', { name: 'Kalender for startvakt' })).toBeVisible()
  await expect(page.locator('input[name="target"]:checked')).toHaveValue(shiftId)
}

test('mobilkalenderen gir direkte anrop før kalenderkontroll, med KI bare på forespørsel', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 })
  await start(page)
  await expect(page.locator('.app-header')).toContainText('Fjordgløtt driftssenter')
  await expect(page.locator('.calendar-day:visible')).toHaveCount(1)
  const { wednesday, thursday, dayShift } = await fjordglottWeek(page)

  let releaseCalendar!: () => void
  const calendarGate = new Promise<void>(resolve => { releaseCalendar = resolve })
  let calendarRequests = 0
  let explainRequests = 0
  const requestOrder: string[] = []
  page.on('request', request => {
    if (request.url().endsWith('/api/explain')) explainRequests++
    if (request.url().endsWith('/api/state')) requestOrder.push('state')
    if (request.url().endsWith('/api/evaluate')) requestOrder.push('evaluate')
  })
  await page.route('**/api/state', async route => {
    if (++calendarRequests !== 1) return route.continue()
    const response = await route.fetch()
    const stale = await response.json()
    stale.current_controls[0].employee_id = 'Foreldet kontroll'
    await calendarGate
    await route.fulfill({ response, json: stale })
  })

  try {
    const roster = page.getByRole('region', { name: 'Vaktkalender' })
    await roster.getByLabel('Velg dag', { exact: true }).selectOption(thursday)
    await openCalendarShift(page, `${thursday}-drift-dag`)
    const startCalendar = page.getByRole('region', { name: 'Kalender for startvakt' })
    await startCalendar.getByLabel('Velg dag', { exact: true }).selectOption(wednesday)
    const start = startCalendar.getByLabel('Velg startvakt', { exact: true })
    await start.selectOption(dayShift)
    await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
    const employee = page.getByLabel('Ansatt', { exact: true })
    await employee.selectOption('A08')
    await expect(start).toHaveValue(dayShift)
    await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
    await employee.selectOption('A01')
    await expect(start).toHaveValue(dayShift)
    await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
    await expect(page.getByText('2 av 2 → 1 av 2')).toBeVisible()
    const searched = page.waitForRequest(request => request.url().endsWith('/api/evaluate'))
    await button(page, 'Marker fravær på vakta').click()
    expect((await searched).postDataJSON()).toMatchObject({
      dataset_id: 'fjordglott',
      search_limit: 0,
      criteria: ['P1'],
      absences: [{ employee_id: 'A01', shift_id: dayShift }],
    })
    const card = page.locator('.call-card')
    await expect(card.getByRole('heading', { name: 'Amira Bakke', exact: true })).toBeVisible()
    await expect(card.getByText('Forslaget med A07 oppfyller scenarioreglene.')).toBeVisible()
    await expect(page.locator('.context')).toContainText('Faktisk udekket: 1 plass(er)')
    expect(requestOrder).toEqual(['evaluate', 'state'])
    expect(explainRequests).toBe(0)

    const call = button(page, 'Ring nå')
    await expect(call).toBeEnabled()
    expect((await call.boundingBox())?.height).toBeGreaterThanOrEqual(48)
    await expect(call).toBeFocused()
    await expect(call).toBeInViewport({ ratio: 1 })
    await expect(button(page, 'Finn alternativer')).toHaveCount(0)
    await expect(page.locator('button:visible, summary:visible')).toHaveCount(3)
    await call.click()
    await expect(card).toContainText('Anrop til Amira Bakke simulert.')
    await button(page, 'Se alternativer').click()
    await page.getByText('Søkeinnstillinger', { exact: true }).click()
    await page.getByRole('checkbox', { name: /^P2/ }).check()
    await expect(button(page, 'Finn alternativer')).toBeEnabled()
    await page.getByRole('checkbox', { name: /^P1/ }).uncheck()
    await expect.poll(async () => (await rankedCandidates(page))[0]).toBe('A03')
    await expect(card).toContainText('Anrop til Amira Bakke simulert.')
    await expect(call).toHaveCount(0)
    await button(page, 'Registrer svar').click()
    await expect(button(page, 'Simuler tilbud')).toHaveCount(0)
    await expect(page.locator('button:visible, summary:visible')).toHaveCount(4)
    await button(page, 'Simuler avslag for Amira Bakke').click()
    await button(page, 'Undersøk et annet alternativ').click()
    await expect(card.getByRole('heading', { name: 'Nora Vågset', exact: true })).toBeVisible()
    expect(explainRequests).toBe(0)

    await inspect(page, 'A03')
    expect(await page.locator('button:visible, summary:visible').count()).toBeLessThanOrEqual(4)
    await page.getByText('Kontroll, historikk og forklaring', { exact: true }).click()
    const explained = page.waitForResponse(response => response.url().endsWith('/api/explain'))
    await button(page, 'Forklar forskjellen').click()
    expect((await explained).ok()).toBe(true)
    await expect(page.getByRole('heading', { name: 'Standard sammenligning · KI er ikke tilgjengelig' })).toBeVisible()
    expect(explainRequests).toBe(1)

    await swapDataset(page, 'hovedscenario')
    const calendarResponse = page.waitForResponse(response => response.url().endsWith('/api/state'))
    releaseCalendar()
    expect((await calendarResponse).ok()).toBe(true)
    await expect(page.locator('.context')).toContainText('hovedscenario / v1.0')
    await expect(page.locator('.context')).toContainText('Ingen simulerte fravær')
    await page.getByText('Flere valg', { exact: true }).click()
    await page.getByText('Kontroll av nåværende bemanning', { exact: true }).click()
    await expect(page.getByRole('heading', { name: 'A01 · konsekvenser' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Foreldet kontroll · konsekvenser' })).toHaveCount(0)
    await openMenu(page)
    await button(page, 'Valg og svar').click()
    await page.getByText('Tidligere valg (1)', { exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Amira Bakke · Direkte erstatter' })).toBeVisible()
  } finally {
    releaseCalendar()
  }
})

test('forhåndsvist ukeutkast brukes med sin versjon i fravær, gjenforsøk og grense 1', async ({ page }) => {
  await start(page)
  const { dayShift, techShift, sourceVersion } = await fjordglottWeek(page)
  await expect(page.locator('.calendar-day:visible')).toHaveCount(7)
  await page.getByText('Turnusforslag', { exact: true }).click()
  const generationPath = '/api/datasets/fjordglott/generate'
  const generatedVersions: string[] = []
  await page.route(`**${generationPath}`, async route => {
    generatedVersions.push(route.request().postDataJSON().version)
    if (generatedVersions.length === 1) {
      return route.fulfill({ status: 409, json: { message: 'Last inn grunnlaget på nytt og lag et nytt forslag.' } })
    }
    if (generatedVersions.length !== 2) return route.continue()
    const response = await route.fetch()
    const draft = await response.json()
    draft.dataset.version = 'utdatert-utkast'
    draft.employees.find((person: { id: string }) => person.id === 'A01').name = 'Maja i forhåndsvisningen'
    await route.fulfill({ response, json: draft })
  })
  await button(page, 'Lag ukeplan').click()
  await expect(page.getByRole('alert')).toContainText('Last inn grunnlaget på nytt')
  await button(page, 'Last inn Fjordgløtt på nytt').click()
  await expect(page.getByRole('heading', { name: 'Forslag til ukeplan' })).toBeVisible()
  await expect(page.locator('.context')).toContainText(`fjordglott / v${sourceVersion}`)
  await expect(page.locator('#week-draft-title + p')).toContainText('utdatert-utkast')
  await expect(page.locator('section[aria-labelledby="week-draft-title"] li').filter({ hasText: 'Maja i forhåndsvisningen' }).first()).toBeVisible()
  await button(page, 'Bruk ukeplan i demoen').click()
  await expect(page.getByRole('alert')).toContainText('Ukeutkastet er utdatert')
  await expect(button(page, 'Bruk ukeplan i demoen')).toHaveCount(0)
  const generation = page.waitForResponse(response => response.url().endsWith(generationPath))
  await button(page, 'Last inn Fjordgløtt på nytt').click()
  const draft = await (await generation).json()
  const draftBasis = { dataset_id: 'fjordglott-generert', version: draft.dataset.version }
  expect(generatedVersions).toEqual([sourceVersion, sourceVersion, sourceVersion])
  await expect(page.getByText(`Versjon ${draftBasis.version}`, { exact: false })).toBeVisible()
  await button(page, 'Bruk ukeplan i demoen').click()
  await expect(page.locator('.context')).toContainText(`${draftBasis.dataset_id} / v${draftBasis.version}`)

  const searches: unknown[] = []
  let simulations = 0
  page.on('request', request => {
    if (request.url().endsWith('/api/absences/simulate')) simulations++
  })
  await page.route('**/api/evaluate', route => {
    searches.push(route.request().postDataJSON())
    return searches.length === 1
      ? route.fulfill({ status: 503, json: { message: 'Midlertidig søkefeil.' } })
      : route.continue()
  })

  await openCalendarShift(page, dayShift)
  await button(page, 'Marker fravær på vakta').click()
  await expect(page.getByRole('alert')).toContainText('Søket feilet.')
  await expect(page.locator('.context')).toContainText('Faktisk udekket: 1 plass(er)')
  await button(page, 'Prøv igjen').click()
  await expect(button(page, 'Ring nå')).toBeEnabled()
  expect(simulations).toBe(1)
  expect(searches).toHaveLength(2)
  expect(searches[0]).toEqual(searches[1])
  expect(searches[1]).toMatchObject({ ...draftBasis, search_limit: 0, target_shift_id: dayShift })

  await inspect(page, 'A02')
  await button(page, 'Velg alternativ').click()
  await button(page, 'Simuler tilbud').click()
  await button(page, 'Undersøk et annet alternativ').click()
  await expect(page.locator('.call-card')).toContainText('Tilbud til Jonas Eikrem simulert.')
  await expect(button(page, 'Ring nå')).toHaveCount(0)

  await button(page, 'Ukesoversikt').click()
  await openCalendarShift(page, techShift)
  await button(page, 'Marker fravær på vakta').click()
  const tryMove = button(page, 'Undersøk andre alternativer med grense 1')
  await expect(tryMove).toBeEnabled()
  await expect(button(page, 'Ring nå')).toHaveCount(0)
  await tryMove.click()
  await expect(page.getByLabel('Søkegrense')).toHaveValue('1')
  await expect(page.locator('#result-title')).toBeVisible()
  await expect(button(page, 'Finn alternativer')).toBeEnabled()
  expect(searches.at(-1)).toMatchObject({ ...draftBasis, search_limit: 1, target_shift_id: techShift })
  expect(simulations).toBe(2)
})


test('vaktkalenderen vurderer klikket vakt og viser dekket målskift uten nytt søk', async ({ page }) => {
  await start(page)
  const { dayShift, monday } = await fjordglottWeek(page)
  await swapDataset(page, 'fjordglott-oppdatert')
  const roster = page.getByRole('region', { name: 'Vaktkalender' })
  const shift = roster.locator(`article[data-shift-id="${dayShift}"]`).filter({ visible: true })
  await expect(shift).toContainText('Amira Bakke')
  await expect(shift).toContainText('Henrik Dahlmo')
  await expect(shift).toContainText('Fravær · låst tildeling')
  const evaluated = page.waitForRequest(request => request.url().endsWith('/api/evaluate'))
  await shift.getByRole('button', { name: /^Se vurdering/ }).click()
  expect((await evaluated).postDataJSON()).toMatchObject({
    dataset_id: 'fjordglott-oppdatert', version: `1.2+${monday}`, target_shift_id: dayShift,
  })
  await expect(page.getByText('Søkestatus: Ikke kjørt – utenfor omfang')).toBeVisible()
  await expect(button(page, 'Finn alternativer')).toBeDisabled()
  await page.getByLabel('Søkegrense').selectOption('0')
  await expect(button(page, 'Finn alternativer')).toBeDisabled()

  await button(page, '1 Fravær').click()
  const startCalendar = page.getByRole('region', { name: 'Kalender for startvakt' })
  await startCalendar.locator(`button[data-shift-id="${dayShift}"]`).filter({ visible: true }).click()
  await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
  await button(page, 'Marker fravær på vakta').click()
  await expect(page.getByText('Søkestatus: Ikke kjørt – utenfor omfang')).toBeVisible()
  await expect(button(page, 'Ring nå')).toHaveCount(0)
  await expect(page.getByText('Ingen direkte erstatter å ringe fra denne vurderingen.')).toHaveCount(0)
  await expect(button(page, 'Undersøk andre alternativer med grense 1')).toHaveCount(0)
})

test('PC kan vise dagens vakter i mobilformat og bytte layout midt i fraværsflyten', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await start(page)
  const { wednesday, dayShift } = await fjordglottWeek(page)
  const today = localDay(new Date().toISOString())
  const dayLabel = fullDay.format(midnight(today))
  await expect(page.locator('.app-dates')).toContainText(`I dag · ${dayLabel}`)
  await expect(page.locator('.app-dates')).toContainText('Simulert vurdering · onsdag')
  await expect(page.locator('.calendar-day:visible')).toHaveCount(7)

  await button(page, 'Vis mobilvisning').click()
  await expect(page.locator('.app-shell')).toHaveCSS('width', '390px')
  await expect(page.locator('.calendar-day:visible')).toHaveCount(1)
  const roster = page.getByRole('region', { name: 'Vaktkalender' })
  const dayPicker = roster.getByLabel('Velg dag', { exact: true })
  await expect(dayPicker).toHaveValue(today)
  await expect(dayPicker.locator('option:checked')).toContainText(`I dag · ${dayLabel}`)
  await expect(roster.locator('.calendar-day:visible')).toContainText(`I dag · ${dayLabel}`)
  await expect(roster.locator('article.calendar-shift')).toHaveCount(await roster.locator('.calendar-empty').count() ? 0 : 1)
  expect(await page.locator('button:visible, summary:visible').count()).toBeLessThanOrEqual(4)
  await openMenu(page)
  await expect(button(page, 'Datagrunnlag')).toBeVisible()
  const menuBox = (await page.getByRole('navigation', { name: 'Sideinnganger' }).boundingBox())!
  const shellBox = (await page.locator('.app-shell').boundingBox())!
  expect(menuBox.x).toBeGreaterThanOrEqual(shellBox.x)
  expect(menuBox.x + menuBox.width).toBeLessThanOrEqual(shellBox.x + shellBox.width)
  await openMenu(page)
  await dayPicker.selectOption(wednesday)
  await openCalendarShift(page, dayShift)

  await openMenu(page)
  await button(page, 'Tilbake til vanlig visning').click()
  await expect(page.locator('.app-shell')).toHaveCSS('width', '1280px')
  await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
  await button(page, 'Marker fravær på vakta').click()
  await expect(button(page, 'Ring nå')).toBeEnabled()
  await button(page, 'Vis mobilvisning').click()
  await expect(page.locator('.call-card')).toContainText('Amira Bakke')
  await expect(page.locator('.context')).toContainText('Faktisk udekket: 1 plass(er)')
})

test('en åpen fane kan laste gjeldende Fjordgløtt-uke ved ukeskiftet', async ({ page }) => {
  const path = '/api/datasets/fjordglott/state'
  const current = await (await page.request.get(path)).json()
  const monday = localDay(current.week_start)
  const previousMonday = addDays(monday, -7)
  await page.clock.setFixedTime(midnight(addDays(monday, -1)))
  await page.route(`**${path}`, route => route.fulfill({ json: {
    ...current, week_start: midnight(previousMonday).toISOString(), week_end: current.week_start,
    dataset: { ...current.dataset, version: `1.0+${previousMonday}` },
  } }), { times: 1 })
  await start(page)
  await expect(page.locator('.context')).toContainText(`v1.0+${previousMonday}`)
  await expect(button(page, 'Last inn denne uka')).toHaveCount(0)

  await page.clock.setFixedTime(midnight(monday))
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await button(page, 'Last inn denne uka').click()
  await expect(page.locator('.context')).toContainText(`v${current.dataset.version}`)
  await expect(button(page, 'Last inn denne uka')).toHaveCount(0)
  await expect(page.locator('.app-dates')).toContainText('I dag · mandag')
})
