import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { addDays, fullDay, localDay, midnight } from '../src/calendarDates'
import type { Dataset, Evaluation } from '../src/api'

// Kjerneflytene fra README «Prøv demoflyten», kjørt mot faktisk backend
// med syntetiske data. Hver test starter en ny økt i en ny fane.

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const morningRoster = (page: Page) => page.getByRole('region', { name: /^(Dagens bemanning|Bemanning på demodagen)$/ })
const searchLimit = (page: Page, limit: '0' | '1') =>
  page.getByRole('group', { name: 'Søkegrense' }).getByRole('radio', { name: new RegExp(`^${limit} ·`) })
const employeePicker = (page: Page) => page.getByRole('button', { name: /^Ansatt / })

async function chooseEmployee(page: Page, id: string) {
  await employeePicker(page).click()
  const picker = page.getByRole('dialog', { name: 'Velg ansatt' })
  if (id) {
    await picker.getByRole('searchbox').fill(id)
    await picker.getByRole('searchbox').press('Enter')
  } else {
    await picker.getByRole('button', { name: 'Fjern valget' }).click()
  }
  await expect(picker).toBeHidden()
}

async function start(page: Page) {
  await page.goto('/')
  await expect(button(page, 'Registrer fravær')).toBeVisible()
}

async function simulateAbsence(page: Page) {
  await button(page, 'Registrer fravær').click()
  await expect(page.getByRole('radio').first()).toBeVisible()
  await button(page, 'Simuler uten søk').click()
  await expect(page.getByRole('heading', { name: 'Sammenlign alternativer', exact: true })).toBeVisible()
}

async function search(page: Page, limit: '0' | '1') {
  await searchLimit(page, limit).check()
  await button(page, 'Finn alternativer').click()
  await expect(page.locator('#result-title')).toBeVisible()
  await expect(button(page, 'Finn alternativer')).toBeEnabled()
}

/** Kandidatene i de rangerte kortene, i visningsrekkefølge. */
async function rankedCandidates(page: Page) {
  const titles = await page.locator('article.card').filter({ hasText: /Rang \d/ }).locator('h3').allTextContents()
  // Overskriften er «Navn (ID) · type», eller «ID · type» når datasettet bare har eksempelnavn.
  return titles.map(title => title.match(/\(([^)]+)\) · /)?.[1] ?? title.split(' · ')[0])
}

async function inspect(page: Page, person: string, kind = 'Direkte erstatter') {
  await page.getByRole('button', { name: new RegExp(`^Undersøk ${person}, ${kind},`) }).first().click()
  await expect(page.getByRole('heading', { name: 'Undersøk alternativ', exact: true })).toBeVisible()
}

async function swapDataset(page: Page, id: string) {
  await button(page, 'Datagrunnlag').click()
  await page.getByRole('button', { name: /^Nytt datasett / }).click()
  const picker = page.getByRole('dialog', { name: 'Velg datasett' })
  await picker.getByRole('searchbox').fill(id)
  await picker.getByText(new RegExp(`^${id} · v`)).click()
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
  await expect(page.getByRole('main')).toContainText('Valgt i økten. Vaktlisten er uendret.')

  await expect(button(page, 'Simuler aksept for A03')).toBeDisabled()
  await button(page, 'Simuler tilbud').click()
  await expect(button(page, 'Simuler tilbud')).toBeDisabled()
  await button(page, 'Simuler aksept for A03').click()
  await expect(page.getByText(/Full simulert aksept/)).toHaveAttribute('data-feedback', 'success')

  // Ukesoversikten viser fortsatt X som udekket: valget innfører ingen tildeling.
  await button(page, 'Ukesoversikt').click()
  await expect(page.locator('article.calendar-shift[data-shift-id="X"]').filter({ visible: true })).toContainText('1 udekket')
  await expect(page.locator('[data-newly-covered]')).toHaveCount(0)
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
  await expect(page.getByRole('main')).toContainText('Ingen gjeldende valg')
  await page.getByText(/^Tidligere valg/).click()
  await expect(page.locator('details').filter({ hasText: /^Tidligere valg/ })).toContainText('hovedscenario')
})

test('én flytting: grense 0 har ingen valgbare, grense 1 dekker begge vakter med to aksepter', async ({ page }) => {
  await start(page)
  await swapDataset(page, 'en-flytting')
  await simulateAbsence(page)
  await search(page, '0')
  await expect(page.getByRole('main')).toContainText('Ingen komplette rangerte forslag på dette grunnlaget.')

  await search(page, '1')
  await inspect(page, 'B', 'Én flytting')
  await button(page, 'Velg alternativ').click()
  await button(page, 'Simuler tilbud').click()
  await button(page, 'Simuler aksept for B').click()
  await expect(page.getByRole('main')).not.toContainText('Full simulert aksept')
  await button(page, 'Simuler aksept for C').click()
  await expect(page.getByRole('main')).toContainText('Full simulert aksept')
})

test('ugyldig fraværsskjema gir koblede feltfeil og ingen simulering', async ({ page }) => {
  await start(page)
  await button(page, 'Registrer fravær').click()
  await chooseEmployee(page, '')
  await button(page, 'Simuler uten søk').click()
  await expect(employeePicker(page)).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByRole('link', { name: 'Velg en ansatt.' })).toBeVisible()
  await expect(page.locator('#form-errors')).toBeFocused()

  await chooseEmployee(page, 'A01')
  await page.getByLabel('Kalenderdager', { exact: true }).fill('0')
  await button(page, 'Simuler uten søk').click()
  await expect(page.getByLabel('Kalenderdager', { exact: true })).toHaveAttribute('aria-invalid', 'true')
  await expect(page.getByRole('heading', { name: 'Registrer fravær', exact: true })).toBeVisible()
  await expect(page.locator('.context')).toContainText('Ingen simulerte fravær')
})

test('gjentatte klikk på søk gir ett gyldig resultat uten feil', async ({ page }) => {
  await start(page)
  await swapDataset(page, 'hovedscenario')
  await simulateAbsence(page)
  await searchLimit(page, '0').check()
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

test('smal fullversjon gir ingen vannrett rulling gjennom flyten', async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 800 })
  const noHorizontalScroll = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
  await start(page)
  await swapDataset(page, 'hovedscenario')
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

test('tastatur: ansattsøk kan avbrytes og søkegrensa kan byttes med piltast', async ({ page }) => {
  await start(page)
  await button(page, 'Registrer fravær').click()
  const employee = employeePicker(page)
  const initial = await employee.innerText()
  await employee.press('Enter')
  const picker = page.getByRole('dialog', { name: 'Velg ansatt' })
  const query = picker.getByRole('searchbox')
  await expect(query).toBeFocused()
  await query.fill('ingen-ansatt-med-dette-navnet')
  await expect(picker.getByRole('status')).toHaveText('Ingen treff.')
  await query.press('Enter')
  await expect(picker).toBeVisible()
  await query.press('Escape')
  await expect(picker).toBeHidden()
  await expect(employee).toHaveText(initial)
  await expect(employee).toBeFocused()
  await employee.press('Enter')
  await expect(query).toHaveValue('')
  await query.press('Escape')

  await button(page, '2 Alternativer').click()
  await expect(searchLimit(page, '1')).toBeChecked()
  await searchLimit(page, '1').press('ArrowUp')
  await expect(searchLimit(page, '0')).toBeChecked()
})


async function fjordglottWeek(page: Page, datasetId = 'fjordglott') {
  const reply = await page.request.get(`/api/datasets/${datasetId}/state`)
  expect(reply.ok()).toBe(true)
  const source = await reply.json()
  const monday = localDay(source.week_start)
  const wednesday = addDays(monday, 2)
  return { monday, wednesday, thursday: addDays(monday, 3), sourceVersion: source.dataset.version,
    dayShift: `${wednesday}-drift-dag`, techShift: `${wednesday}-teknisk` }
}

async function openCalendarShift(page: Page, shiftId: string) {
  const shift = page.getByRole('region', { name: 'Vaktkalender' })
    .locator(`article[data-shift-id="${shiftId}"]`).filter({ visible: true })
  await shift.getByRole('button', { name: /^Åpne fravær/ }).click()
  await expect(page.getByRole('region', { name: 'Kalender for startvakt' })).toBeVisible()
  await expect(page.locator('input[name="target"]:checked')).toHaveValue(shiftId)
}

test('kalenderen i fullversjonen gir direkte anrop før kalenderkontroll, med KI på forespørsel', async ({ page }) => {
  await page.setViewportSize({ width: 970, height: 600 })
  await start(page)
  await expect(page.locator('.app-header:visible')).toContainText('Fjordgløtt driftssenter')
  await expect(page.locator('.calendar-day:visible')).toHaveCount(1)
  await expect(button(page, 'Ukesoversikt')).toHaveAttribute('aria-current', 'page')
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
    await roster.locator(`button[data-day="${thursday}"]`).click()
    await openCalendarShift(page, `${thursday}-drift-dag`)
    const startCalendar = page.getByRole('region', { name: 'Kalender for startvakt' })
    await startCalendar.locator(`button[data-day="${wednesday}"]`).click()
    const start = startCalendar.locator(`button[data-shift-id="${dayShift}"]`).filter({ visible: true })
    await start.click()
    await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
    await chooseEmployee(page, 'A08')
    await expect(start).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
    await chooseEmployee(page, 'A01')
    await expect(start).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
    await expect(page.getByText('2 av 2 → 1 av 2')).toBeVisible()
    const searched = page.waitForRequest(request => request.url().endsWith('/api/evaluate'))
    await button(page, 'Simuler fravær og søk').click()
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
    await expect(call).toHaveAccessibleDescription(/Amira Bakke.*Driftsvakt.*Anropet simuleres/)
    expect((await call.boundingBox())?.height).toBeGreaterThanOrEqual(48)
    await expect(call).toBeFocused()
    await expect(call).toBeInViewport({ ratio: 1 })
    await call.click()
    await expect(card).toContainText('Anrop til Amira Bakke simulert.')
    await page.getByRole('checkbox', { name: /^P2/ }).check()
    await expect(button(page, 'Finn alternativer')).toBeEnabled()
    await page.getByRole('checkbox', { name: /^P1/ }).uncheck()
    await expect.poll(async () => (await rankedCandidates(page))[0]).toBe('A03')
    await expect(card).toContainText('Anrop til Amira Bakke simulert.')
    await expect(call).toHaveCount(0)
    await button(page, 'Registrer svar').click()
    await button(page, 'Simuler avslag for Amira Bakke').click()
    await button(page, 'Undersøk et annet alternativ').click()
    await expect(card.getByRole('heading', { name: 'Nora Vågset', exact: true })).toBeVisible()
    expect(explainRequests).toBe(0)

    await inspect(page, 'A03')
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
    const controls = page.getByRole('region', { name: 'Kontroll av nåværende bemanning' })
    await expect(controls.getByText(/personer kontrollert/)).toBeVisible()
    await expect(page.getByText('Hvile før og etter forslaget')).toHaveCount(0)
    const downloading = page.waitForEvent('download')
    await controls.getByRole('button', { name: 'Last ned kontrollrapport (.txt)' }).click()
    const download = await downloading
    expect(download.suggestedFilename()).toMatch(/^vaktmatch-bemanningskontroll-hovedscenario-.*\.txt$/)
    const report = await readFile(await download.path(), 'utf8')
    expect(report).toContain('hovedscenario / v1.0')
    expect(report).toMatch(/\r\nA01\r\nKontrollstatus/)
    expect(report).toContain('Hvile · samme grunnlag før og etter')
    expect(report).toContain('Kilde ·')
    expect(report).not.toContain('Foreldet kontroll')
    await expect(page.getByText('Hvile før og etter forslaget')).toHaveCount(0)
    await button(page, '3 Valg').click()
    await page.getByText('Tidligere valg (1)', { exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Amira Bakke · Direkte erstatter' })).toBeVisible()
  } finally {
    releaseCalendar()
  }
})

test('turnusforslag kan åpnes direkte og forkastes fra ukesoversikten', async ({ page }) => {
  await start(page)
  const { sourceVersion } = await fjordglottWeek(page)
  const generate = button(page, 'Lag turnusforslag')
  await expect(generate).toBeInViewport()

  const generation = page.waitForResponse(response => response.request().method() === 'POST' &&
    response.url().endsWith('/api/datasets/fjordglott/generate'))
  await generate.press('Enter')
  const draft: Dataset = await (await generation).json()
  const title = page.getByRole('heading', { name: 'Forslag til ukeplan' })
  await expect(title).toBeFocused()
  await expect(title).toBeInViewport()
  const outcome = page.getByRole('region', { name: 'Forslag til ukeplan' }).locator('.outcome-feedback')
  const fullyCovered = draft.coverage.some(row => row.required > 0) && draft.coverage.every(row => row.uncovered === 0)
  await expect(outcome).toHaveAttribute('data-feedback', fullyCovered ? 'success' : 'warning')
  await expect(page.locator('.context')).toContainText(`fjordglott / v${sourceVersion}`)

  await button(page, 'Forkast forslag').click()
  await expect(title).toHaveCount(0)
  await expect(generate).toBeFocused()
  await expect(page.locator('.context')).toContainText(`fjordglott / v${sourceVersion}`)
})

test('forhåndsvist ukeutkast brukes med sin versjon i fravær, gjenforsøk og grense 1', async ({ page }) => {
  await start(page)
  const { dayShift, techShift, sourceVersion } = await fjordglottWeek(page)
  await expect(page.locator('.calendar-day:visible')).toHaveCount(7)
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
  await button(page, 'Lag turnusforslag').click()
  await expect(page.getByRole('alert')).toContainText('Last inn grunnlaget på nytt')
  await expect(page.getByRole('alert')).toBeFocused()
  await button(page, 'Last inn Fjordgløtt på nytt').click()
  await expect(page.getByRole('heading', { name: 'Forslag til ukeplan' })).toBeVisible()
  await expect(page.locator('.context')).toContainText(`fjordglott / v${sourceVersion}`)
  const draftPreview = page.getByRole('region', { name: 'Forslag til ukeplan' })
  await expect(draftPreview.getByText('Utkast', { exact: true })).toBeVisible()
  await expect(draftPreview.getByText(/^Versjon /)).toContainText('utdatert-utkast')
  await expect(draftPreview.getByRole('listitem').filter({ hasText: 'Maja i forhåndsvisningen' }).first()).toBeVisible()
  await button(page, 'Bruk ukeplan i demoen').click()
  await expect(page.getByRole('alert')).toContainText('Ukeutkastet er utdatert')
  await expect(page.getByRole('alert')).toBeFocused()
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
  await button(page, 'Simuler fravær og søk').click()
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
  await button(page, 'Simuler fravær og søk').click()
  const tryMove = button(page, 'Undersøk andre alternativer med grense 1')
  await expect(tryMove).toBeEnabled()
  await expect(button(page, 'Ring nå')).toHaveCount(0)
  await expect(page.locator('#direct-result-empty')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(tryMove).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(searchLimit(page, '1')).toBeChecked()
  await expect(page.locator('#result-title')).toBeVisible()
  await expect(button(page, 'Finn alternativer')).toBeEnabled()
  expect(searches.at(-1)).toMatchObject({ ...draftBasis, search_limit: 1, target_shift_id: techShift })
  expect(simulations).toBe(2)
})


test('vaktkalenderen vurderer klikket vakt og viser dekket målskift uten nytt søk', async ({ page }) => {
  await start(page)
  const { dayShift, sourceVersion } = await fjordglottWeek(page, 'fjordglott-oppdatert')
  await swapDataset(page, 'fjordglott-oppdatert')
  const roster = page.getByRole('region', { name: 'Vaktkalender' })
  const shift = roster.locator(`article[data-shift-id="${dayShift}"]`).filter({ visible: true })
  await expect(shift).toContainText('Amira Bakke')
  await expect(shift).toContainText('Henrik Dahlmo')
  await expect(shift).toContainText('Fravær · låst tildeling')
  const evaluated = page.waitForRequest(request => request.url().endsWith('/api/evaluate'))
  await shift.getByRole('button', { name: /^Se vurdering/ }).click()
  expect((await evaluated).postDataJSON()).toMatchObject({
    dataset_id: 'fjordglott-oppdatert', version: sourceVersion, target_shift_id: dayShift,
  })
  await expect(page.getByText('Søkestatus: Ikke kjørt – utenfor omfang')).toBeVisible()
  await expect(button(page, 'Finn alternativer')).toBeDisabled()
  await searchLimit(page, '0').check()
  await expect(button(page, 'Finn alternativer')).toBeDisabled()

  await button(page, '1 Fravær').click()
  const startCalendar = page.getByRole('region', { name: 'Kalender for startvakt' })
  await startCalendar.locator(`button[data-shift-id="${dayShift}"]`).filter({ visible: true }).click()
  await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
  await button(page, 'Simuler fravær og søk').click()
  await expect(page.getByText('Søkestatus: Ikke kjørt – utenfor omfang')).toBeVisible()
  await expect(button(page, 'Ring nå')).toHaveCount(0)
  await expect(page.getByText('Ingen direkte erstatter å ringe fra denne vurderingen.')).toHaveCount(0)
  await expect(button(page, 'Undersøk andre alternativer med grense 1')).toHaveCount(0)
})

test('innlastet dekning fremhever en tidligere udekket vakt også med redusert bevegelse', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await start(page)
  const { dayShift } = await fjordglottWeek(page)
  await expect(page.locator('[data-newly-covered]')).toHaveCount(0)
  await openCalendarShift(page, dayShift)
  await button(page, 'Simuler fravær og søk').click()
  await expect(button(page, 'Ring nå')).toBeVisible()
  await button(page, 'Ukesoversikt').click()
  const shift = page.locator(`article[data-shift-id="${dayShift}"]:visible`)
  await expect(shift).toContainText('1 udekket')

  await swapDataset(page, 'fjordglott-oppdatert')
  await expect(shift).toHaveAttribute('data-newly-covered', 'true')
  await expect(shift).toContainText('Bemannet')
  await expect(shift).toHaveCSS('animation-name', 'none')
  await expect(page.getByRole('status')).toContainText('Én tidligere udekket vakt er nå bemannet i demoen.')
})

test('PC kan prøve morgenvisningen uten å miste vaktvalget i fullversjonen', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await start(page)
  const { dayShift } = await fjordglottWeek(page)
  await openCalendarShift(page, dayShift)
  await button(page, 'Vis mobilvisning').click()
  await expect(page.locator('.morning-app')).toHaveCSS('width', '390px')
  await expect(page.getByRole('heading', { name: /^På jobb / })).toBeVisible()
  await expect(morningRoster(page)).toBeVisible()
  await expect(page.getByRole('region', { name: 'Kalender for startvakt' })).toHaveCount(0)
  await button(page, 'Meny').click()
  await button(page, 'Tilbake til fullversjon').click()
  await expect(page.getByRole('heading', { name: 'Registrer fravær' })).toBeVisible()
  await expect(page.locator('input[name="target"]:checked')).toHaveValue(dayShift)
})

test.describe('fullversjon på mobil', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' })

  test('morgenmenyen åpner UJ-1 med P1 og P2 og beholder øktvalget ved bytte', async ({ page }) => {
    const noHorizontalScroll = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)
    await page.goto('/')
    await expect(morningRoster(page)).toBeVisible()
    await button(page, 'Meny').tap()
    await button(page, 'Åpne fullversjon').tap()
    await expect(page.getByRole('heading', { name: 'Ukesoversikt', exact: true })).toBeFocused()
    await expect(button(page, 'Registrer fravær')).toBeVisible()
    expect(await noHorizontalScroll()).toBe(true)

    await swapDataset(page, 'hovedscenario')
    await simulateAbsence(page)
    await expect(page.locator('.context')).toContainText('A01 på X')
    await search(page, '0')
    await expect.poll(() => rankedCandidates(page)).toEqual(['A02', 'A03'])
    expect(await noHorizontalScroll()).toBe(true)
    await page.getByRole('checkbox', { name: /^P2/ }).check()
    await page.getByRole('checkbox', { name: /^P1/ }).uncheck()
    await expect.poll(() => rankedCandidates(page)).toEqual(['A03', 'A02'])
    await inspect(page, 'A03')
    await button(page, 'Velg alternativ').tap()
    await expect(page.getByRole('heading', { name: 'Valg og tilbud' })).toBeVisible()
    const selection = page.getByRole('heading', { name: /^A03 · Direkte erstatter/ })
    await expect(selection).toBeVisible()
    expect(await noHorizontalScroll()).toBe(true)

    await button(page, 'Tilbake til morgenvisning').tap()
    await expect(page.getByRole('heading', { name: /^På jobb / })).toBeFocused()
    await button(page, 'Meny').tap()
    await button(page, 'Åpne fullversjon').tap()
    await expect(selection).toBeVisible()
  })
})

test('360 px morgenflyt viser bemanningen og finner en direkte erstatter', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const source = await (await page.request.get('/api/datasets/fjordglott/state')).json()
  const day = localDay(source.assessment_time)
  const morning = { ...source.dataset, id: 'fjordglott-morgen', version: `test-morgen-${day}` }
  await page.route('**/api/datasets/fjordglott-morgen/state', route => route.fulfill({ json: { ...source, dataset: morning } }))
  let explanationRequests = 0
  await page.route(/\/api\/(absences\/simulate|evaluate|explain)$/, async route => {
    const body = route.request().postDataJSON()
    expect(body).toMatchObject({ dataset_id: morning.id, version: morning.version })
    if (route.request().url().endsWith('/evaluate')) expect(body.search_limit).toBe(0)
    if (route.request().url().endsWith('/explain')) {
      explanationRequests++
      expect(body).toMatchObject({
        search_limit: 0, target_shift_id: day + '-drift-dag',
        absences: [{ employee_id: 'A01', shift_id: day + '-drift-dag' }],
        alternative_id: expect.any(String), session_id: expect.any(String),
      })
    }
    const response = await route.fetch({ postData: { ...body, dataset_id: source.dataset.id, version: source.dataset.version } })
    await route.fulfill({ response })
  })
  await page.goto('/')
  const roster = morningRoster(page)
  const people = roster.getByRole('listitem')
  await expect(people).toHaveCount(5)
  await expect(roster).toContainText('Maja Solvik')
  await expect(roster).not.toContainText('Amira Bakke')
  await expect(page.locator('.morning-app')).toContainText(fullDay.format(midnight(day)))
  let registrations = 0
  page.on('request', request => { if (request.url().endsWith('/api/absences/simulate')) registrations++ })
  const maja = button(page, 'Maja Solvik')
  await maja.click()
  await expect(maja).toHaveAttribute('aria-expanded', 'true')
  const absence = roster.getByRole('form', { name: 'Meld fravær for Maja Solvik' })
  await expect(absence.getByRole('radio')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: /^På jobb / })).toBeVisible()
  await expect(people).toHaveCount(5)
  expect(registrations).toBe(0)
  await absence.getByRole('button', { name: 'Meld fravær og finn erstatter' }).click()
  await expect(page.getByRole('heading', { name: 'Amira Bakke' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Fravær for Maja Solvik' })).toBeFocused()
  await expect(roster).toBeVisible()
  await expect(people).toHaveCount(4)
  expect(registrations).toBe(1)
  expect(explanationRequests).toBe(0)
  const helpButton = button(page, 'KI-hjelp')
  const help = page.getByRole('region', { name: 'Hjelp til vurderingen' })
  await expect(helpButton).toHaveAttribute('aria-expanded', 'false')
  await expect(help).toBeHidden()
  await helpButton.click()
  await expect(help.getByRole('status')).toHaveText('Regelbasert')
  const rest = help.getByRole('figure', { name: 'Hvile rundt vakta' })
  const hours = help.getByRole('figure', { name: 'Ukestimer' })
  await expect(help.getByText('Vakta mangler én person.')).toBeVisible()
  await expect(rest.locator('dt')).toHaveText(['Før vakta', 'Etter vakta'])
  await expect(rest.locator('dd')).toHaveText(['16 t', '16 t'])
  await expect(hours.locator('dt')).toHaveText(['Planlagt', 'Med vakta'])
  await expect(hours.locator('dd')).toHaveText(['24 t', '32 t'])
  await expect(hours.getByText('24 t registrert')).toBeVisible()
  await expect(hours.getByText('0–40 t')).toBeVisible()
  const fill = hours.locator('.morning-chart-fill').last()
  const motion = await fill.evaluate(element => {
    const effect = element.getAnimations()[0]?.effect
    return effect instanceof KeyframeEffect ? effect.getKeyframes().map(frame => frame.transform) : []
  })
  expect(motion).toEqual(['scaleX(0)', 'scaleX(1)'])
  const proportions = await hours.locator('.morning-chart-fill').evaluateAll(elements => elements.map(element =>
    Number.parseFloat(getComputedStyle(element).width) / Number.parseFloat(getComputedStyle(element.parentElement!).width)))
  expect(proportions).toHaveLength(2)
  expect(proportions[0]).toBeCloseTo(0.6, 2)
  expect(proportions[1]).toBeCloseTo(0.8, 2)
  await expect(help.getByText('Forslaget dekker vakta.')).toBeVisible()
  await expect(help.getByText('Bekreft med kandidaten.')).toBeVisible()
  const details = help.locator('details')
  const fallback = help.getByText(/ingen språkmodell er satt opp/)
  await expect(fallback).toBeHidden()
  await details.locator('summary').click()
  await expect(fallback).toBeVisible()
  expect(explanationRequests).toBe(1)
  await helpButton.click()
  await expect(help).toBeHidden()
  await page.emulateMedia({ reducedMotion: 'reduce', forcedColors: 'active' })
  await helpButton.click()
  await expect(help).toBeVisible()
  await expect(fill).toHaveCSS('animation-name', 'none')
  expect(await fill.evaluate(element =>
    getComputedStyle(element).backgroundColor !== getComputedStyle(element.parentElement!).backgroundColor)).toBe(true)
  expect(explanationRequests).toBe(1)
  await button(page, 'Ring nå').click()
  await expect(help).toContainText('Registrer svaret fra kandidaten.')
  await button(page, 'Takker ja').click()
  await expect(help).toContainText('Oppdater vaktplanen når avtalen er bekreftet.')
  await expect(help.getByText('Planen mangler fortsatt én person til vakta.')).toBeVisible()
  await expect(hours.locator('dd')).toHaveText(['24 t', '32 t'])
  await expect(page.getByText('Amira Bakke har takket ja i demoen.')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360)
  await expect(people).toHaveCount(4)
  await expect(roster.getByText('Simulert fravær · Maja Solvik')).toBeVisible()
  await page.setViewportSize({ width: 320, height: 800 })
  await page.evaluate(() => { document.documentElement.style.fontSize = '32px' })
  const firstChart = (await rest.boundingBox())!
  expect((await hours.boundingBox())!.y).toBeGreaterThan(firstChart.y + firstChart.height)

  await page.evaluate(() => { document.documentElement.style.removeProperty('font-size') })
  await page.setViewportSize({ width: 360, height: 800 })
  await button(page, 'Henrik Dahlmo').click()
  await button(page, 'Meld fravær og finn erstatter').click()
  await expect(page.getByRole('heading', { name: 'Fravær for Henrik Dahlmo' })).toBeVisible()
  await helpButton.click()
  await expect(help).toContainText('Vakta mangler 2 personer.')
  await expect(help).toContainText('Avklar bemanningen manuelt.')
  await expect(help).not.toContainText('omfordeling')
  await expect(help.getByRole('figure')).toHaveCount(0)
})

test('KI-hjelp bruker gjeldende kandidat og lar lederen registrere svar mens den laster', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 })
  const source: Dataset = await (await page.request.get('/api/datasets/fjordglott/state')).json()
  const morning = { ...source.dataset, id: 'fjordglott-morgen', version: 'test-morgen-ki-bytte' }
  const candidateByAlternative = new Map<string, string>()
  await page.route('**/api/datasets/fjordglott-morgen/state', route => route.fulfill({ json: { ...source, dataset: morning } }))
  await page.route(/\/api\/(absences\/simulate|evaluate)$/, async route => {
    const body = route.request().postDataJSON()
    const response = await route.fetch({ postData: { ...body, dataset_id: source.dataset.id, version: source.dataset.version } })
    if (route.request().url().endsWith('/evaluate')) {
      const evaluation: Evaluation = await response.json()
      for (const alternative of evaluation.alternatives) {
        candidateByAlternative.set(alternative.id, alternative.candidate_id)
        if (alternative.candidate_id === 'A03') {
          const previousWeek = alternative.history.find(person => person.employee_id === 'A03')!.weeks.at(-1)!
          previousWeek.known_hours = '18'
          previousWeek.complete = false
        }
      }
      await route.fulfill({ response, json: evaluation })
      return
    }
    await route.fulfill({ response })
  })
  let finishFirst: () => void = () => {}
  const firstReply = new Promise<void>(resolve => { finishFirst = resolve })
  const requested: string[] = []
  let outOfDate = false
  await page.route('**/api/explain', async route => {
    if (outOfDate) return route.fulfill({ status: 409, json: { message: 'Dataversjonen er utdatert.' } })
    const body = route.request().postDataJSON()
    expect(body).toMatchObject({ dataset_id: morning.id, version: morning.version, search_limit: 0 })
    const candidateId = candidateByAlternative.get(body.alternative_id)!
    requested.push(candidateId)
    if (requested.length === 1) await firstReply
    await route.fulfill({ json: {
      mode: 'ki', source: 'testmodell', message: '', reference_id: null,
      explanation: { short_answer: candidateId + ' har bestått kontrollen.', tradeoff: '', consequences: '', uncertainty: '' },
    } })
  })

  await page.goto('/')
  await button(page, 'Maja Solvik').click()
  await button(page, 'Meld fravær og finn erstatter').click()
  await expect(page.getByRole('heading', { name: 'Amira Bakke' })).toBeVisible()
  const firstRequest = page.waitForRequest(request => request.url().endsWith('/api/explain'))
  await button(page, 'KI-hjelp').click()
  const help = page.getByRole('region', { name: 'Hjelp til vurderingen' })
  await expect(help.getByRole('status')).toHaveText('Henter KI …')
  await expect.poll(() => requested).toEqual(['A07'])
  const first = await firstRequest
  const abandoned = page.waitForEvent('requestfailed', { predicate: request => request === first })
  await button(page, 'Ring nå').click()
  await button(page, 'Takker nei').click()
  finishFirst()
  await abandoned
  await expect(page.getByRole('heading', { name: 'Nora Vågset' })).toBeVisible()
  await expect(help).toBeHidden()
  await button(page, 'KI-hjelp').click()
  await expect(help.getByRole('status')).toHaveText('KI-forklaring')
  await expect(help.getByRole('figure', { name: 'Ukestimer' }).locator('dd')).toHaveText(['32 t', '40 t'])
  await expect(help.getByRole('figure', { name: 'Hvile rundt vakta' }).locator('dd')).toHaveText(['16 t', '23 t'])
  await expect(help.getByText('18 t registrert')).toBeVisible()
  await expect(help.getByText('Ufullstendig grunnlag')).toBeVisible()
  const modelText = help.getByText('Nora Vågset har bestått kontrollen.')
  await expect(modelText).toBeHidden()
  await help.locator('details summary').click()
  await expect(modelText).toBeVisible()
  await expect(help).not.toContainText('Amira Bakke')
  expect(requested).toEqual(['A07', 'A03'])

  outOfDate = true
  await page.reload()
  await button(page, 'Maja Solvik').click()
  await button(page, 'Meld fravær og finn erstatter').click()
  await button(page, 'KI-hjelp').click()
  await expect(page.getByRole('alert')).toContainText('Dataversjonen er utdatert.')
  await expect(button(page, 'Ring nå')).toBeDisabled()
  await expect(button(page, 'Last inn dagens plan')).toBeEnabled()
})

test('morgenvisningen bruker dagens faktiske API-grunnlag eller viser stengt dag', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  const source: Dataset = await (await page.request.get('/api/datasets/fjordglott-morgen/state')).json()
  const day = localDay(source.assessment_time)
  const dayShifts = source.shifts.filter(shift => localDay(shift.start) === day)
  const first = source.coverage.find(row => row.assigned.length && dayShifts.some(shift => shift.id === row.shift_id &&
    +new Date(shift.start) > +new Date(source.assessment_time)))
  await page.goto('/')
  const roster = morningRoster(page)
  await expect(roster).toBeVisible()
  for (const id of ['V02', 'V03']) {
    await expect(roster).not.toContainText(source.employees.find(employee => employee.id === id)!.name)
  }
  if (!first) {
    await expect(roster.getByRole('button')).toHaveCount(0)
    await expect(roster).toContainText('Ingen planlagte vakter.')
    return
  }
  const person = source.employees.find(employee => employee.id === first.assigned[0])!
  await button(page, person.name).click()
  const shiftChoice = page.locator(`input[name="morning-shift"][value="${first.shift_id}"]`)
  if (await shiftChoice.isVisible()) await shiftChoice.check()
  const searched = page.waitForResponse(response => response.url().endsWith('/api/evaluate'))
  await button(page, 'Meld fravær og finn erstatter').click()
  const response = await searched
  expect(response.ok()).toBe(true)
  expect(response.request().postDataJSON()).toMatchObject({
    dataset_id: source.dataset.id, version: source.dataset.version, target_shift_id: first.shift_id, search_limit: 0,
  })
})

test('morgenvisningen navngir bemanningen etter dagen som vises', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  const source: Dataset = await (await page.request.get('/api/datasets/fjordglott/state')).json()
  const day = localDay(source.assessment_time)
  const sunday = addDays(localDay(source.week_start), 6)
  await page.route('**/api/datasets/fjordglott-morgen/state', route => route.fulfill({ json: source }))

  for (const [today, title] of [[day, 'Dagens bemanning'], [sunday, 'Bemanning på demodagen']]) {
    await page.clock.setFixedTime(midnight(today))
    await page.goto('/')
    const roster = page.getByRole('region', { name: title, exact: true })
    await expect(roster.getByRole('heading', { name: title, exact: true })).toBeVisible()
    await button(page, 'Meny').click()
    await page.getByRole('navigation', { name: 'Morgenmeny' }).getByRole('button', { name: title, exact: true }).click()
    await expect(roster).toBeFocused()
  }
})

test('en grå vakt uten direkte erstatter kan fortsatt registreres som fravær', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const source: Dataset = await (await page.request.get('/api/datasets/fjordglott/state')).json()
  const wednesday = localDay(source.assessment_time)
  const technical = { employee_id: 'A04', shift_id: wednesday + '-teknisk' }
  const morning = { ...source.dataset, id: 'fjordglott-morgen', version: 'test-morgen-onsdag' }
  await page.route('**/api/datasets/fjordglott-morgen/state', route => route.fulfill({ json: {
    ...source, dataset: morning, direct_replacement_gaps: [technical],
  } }))
  await page.route(/\/api\/(absences\/simulate|evaluate)$/, async route => {
    const body = route.request().postDataJSON()
    const response = await route.fetch({ postData: { ...body, dataset_id: source.dataset.id, version: source.dataset.version } })
    await route.fulfill({ response })
  })

  let explanationRequests = 0
  page.on('request', request => { if (request.url().endsWith('/api/explain')) explanationRequests++ })
  await page.goto('/')
  const roster = morningRoster(page)
  const sander = roster.getByRole('button', { name: 'Sander Årnes' })
  await expect(sander).toHaveClass(/morning-person--no-replacement/)
  await expect(sander).toHaveAccessibleDescription(/Ingen bekreftet direkte erstatter/)
  await expect(sander).toBeEnabled()
  await expect(roster.getByRole('button', { name: 'Maja Solvik' })).not.toHaveClass(/morning-person--no-replacement/)
  await sander.click()
  await roster.getByRole('button', { name: 'Meld fravær og finn erstatter' }).click()

  const result = page.locator('.morning-case')
  await expect(result.getByRole('heading', { name: 'Fravær for Sander Årnes' })).toBeVisible()
  await expect(result.getByText('Ingen direkte erstatter oppfyller reglene.')).toBeVisible()
  await expect(result.getByRole('button', { name: 'Ring nå' })).toHaveCount(0)
  await button(page, 'KI-hjelp').click()
  const help = result.getByRole('region', { name: 'Hjelp til vurderingen' })
  await expect(help.getByText('Vakta mangler én person.')).toBeVisible()
  await expect(help.getByRole('figure')).toHaveCount(0)
  await expect(help).toContainText('Ingen bekreftet direkte erstatter.')
  await expect(help).toContainText('Avvik eller mangler i')
  await expect(help).toContainText('Vurder omfordeling i fullversjonen på PC.')
  expect(explanationRequests).toBe(0)
  await expect(roster.getByText('Simulert fravær · Sander Årnes')).toBeVisible()
})

test('fredagens tekniske vakt og kveldsvakt får forslag merket Ringevikar', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 820 })
  const source: Dataset = await (await page.request.get('/api/datasets/fjordglott/state')).json()
  const friday = addDays(localDay(source.week_start), 4)
  const morning = {
    ...source.dataset, id: 'fjordglott-morgen', version: 'test-morgen-fredag',
  }
  await page.route('**/api/datasets/fjordglott-morgen/state', route => route.fulfill({ json: {
    ...source, dataset: morning, assessment_time: source.assessment_time.replace(localDay(source.assessment_time), friday),
  } }))
  await page.route(/\/api\/(absences\/simulate|evaluate|explain)$/, async route => {
    const body = route.request().postDataJSON()
    expect(body).toMatchObject({ dataset_id: morning.id, version: morning.version })
    const response = await route.fetch({ postData: { ...body, dataset_id: source.dataset.id, version: source.dataset.version } })
    await route.fulfill({ response })
  })

  for (const [absent, replacement] of [['Selma Breivik', 'Iben Sæther'], ['Sander Årnes', 'Tobias Rønning']]) {
    await page.goto('/')
    const roster = morningRoster(page)
    await expect(roster).toBeVisible()
    await expect(roster).not.toContainText(replacement)
    await roster.getByRole('button', { name: absent }).click()
    await roster.getByRole('button', { name: 'Meld fravær og finn erstatter' }).click()
    const casePanel = page.locator('.morning-case')
    await expect(casePanel.getByRole('heading', { name: replacement })).toBeVisible()
    await expect(casePanel.getByText('Ringevikar', { exact: true })).toBeVisible()
    await casePanel.getByRole('button', { name: 'KI-hjelp' }).click()
    const help = casePanel.getByRole('region', { name: 'Hjelp til vurderingen' })
    await expect(help.getByRole('figure', { name: 'Hvile rundt vakta' })).toContainText('Ingen nabovakter registrert.')
    await expect(help.getByRole('figure', { name: 'Ukestimer' }).locator('dd')).toHaveText(['0 t', '8 t'])
    await expect(help.getByText('0 t registrert')).toBeVisible()
    await expect(help.getByRole('status')).toHaveText('Regelbasert')
    await casePanel.getByRole('button', { name: 'Ring nå' }).click()
    await casePanel.getByRole('button', { name: 'Takker ja' }).click()
    await expect(casePanel.getByText(replacement + ' har takket ja i demoen.')).toBeVisible()
  }
})

test('valg av et annet navn lukker raden og nullstiller et tidligere vaktvalg', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  const source: Dataset = await (await page.request.get('/api/datasets/fjordglott/state')).json()
  const day = localDay(source.assessment_time)
  const dayShift = source.shifts.find(shift => shift.id === `${day}-drift-dag`)!
  const extraShift = { ...dayShift, id: 'ekstravakt', required_skill: 'Ekstravakt', required_count: 1,
    start: dayShift.start.replace('T07:', 'T16:'), end: dayShift.end.replace('T15:', 'T18:') }
  await page.route('**/api/datasets/fjordglott-morgen/state', route => route.fulfill({ json: {
    ...source,
    shifts: [...source.shifts, extraShift],
    direct_replacement_gaps: [{ employee_id: 'A01', shift_id: extraShift.id }],
    coverage: [...source.coverage, { shift_id: extraShift.id, required: 1, assigned: ['A01'], uncovered: 0 }],
  } }))
  await page.goto('/')
  const majaButton = button(page, 'Maja Solvik')
  await expect(majaButton.locator('.morning-slot--no-replacement')).toContainText('Ekstravakt')
  await expect(majaButton).not.toHaveClass(/morning-person--no-replacement/)
  await majaButton.click()
  const submit = button(page, 'Meld fravær og finn erstatter')
  await expect(submit).toBeDisabled()
  await expect(page.getByRole('radio', { name: /Ekstravakt.*Ingen bekreftet direkte erstatter/ })).toBeVisible()
  await expect(page.getByRole('radio', { name: /Driftsvakt.*Ingen bekreftet direkte erstatter/ })).toHaveCount(0)
  await page.getByRole('radio', { name: /Ekstravakt/ }).check()
  await expect(submit).toBeEnabled()
  await button(page, 'Jonas Eikrem').click()
  await expect(button(page, 'Maja Solvik')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('form', { name: 'Meld fravær for Jonas Eikrem' })).toBeVisible()
  await button(page, 'Maja Solvik').click()
  await expect(submit).toBeDisabled()
  await button(page, 'Maja Solvik').click()
  await expect(submit).toHaveCount(0)

  let attempts = 0
  await page.route('**/api/absences/simulate', route => {
    const body = route.request().postDataJSON()
    expect(body.absence).toEqual({ employee_id: 'A01', shift_id: extraShift.id })
    if (++attempts === 1) return route.fulfill({ status: 503, json: { message: 'Fraværet ble ikke registrert. Prøv igjen.' } })
    return route.fulfill({ json: {
      absences: [body.absence],
      direct_replacement_gaps: [{ employee_id: 'A01', shift_id: dayShift.id }],
      coverage: [...source.coverage, { shift_id: extraShift.id, required: 1, assigned: [], uncovered: 1 }],
    } })
  })
  await page.route('**/api/evaluate', route => {
    const body = route.request().postDataJSON()
    expect(body.target_shift_id).toBe(extraShift.id)
    return route.fulfill({ json: {
      ...body, search_status: 'fullfort', alternatives: [],
      coverage: [...source.coverage, { shift_id: extraShift.id, required: 1, assigned: [], uncovered: 1 }],
    } })
  })
  await button(page, 'Maja Solvik').click()
  await page.getByRole('radio', { name: /Ekstravakt/ }).check()
  await submit.click()
  const error = page.getByRole('form', { name: 'Meld fravær for Maja Solvik' }).getByRole('alert')
  await expect(error).toContainText('Fraværet ble ikke registrert.')
  await expect(error).toBeFocused()
  await submit.click()
  await expect(page.getByText('Ingen direkte erstatter oppfyller reglene.')).toBeVisible()
  const maja = page.getByRole('listitem').filter({ hasText: 'Maja Solvik' })
  await expect(maja).toContainText('Driftsvakt')
  await expect(maja).not.toContainText('Ekstravakt')
  await expect(majaButton).toHaveClass(/morning-person--no-replacement/)
  await expect(majaButton.locator('.morning-slot--no-replacement')).toContainText('Driftsvakt')
})

test('morgenvisningen skjuler utdatert bemanning hvis et dagskift ikke kan lastes', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  const path = '/api/datasets/fjordglott-morgen/state'
  const today = localDay(new Date().toISOString())
  await page.clock.setFixedTime(midnight(today))
  await page.goto('/')
  await expect(morningRoster(page)).toBeVisible()
  await page.route(`**${path}`, route => route.fulfill({ status: 503, json: { message: 'Dagens plan er utilgjengelig.' } }))
  await page.clock.setFixedTime(midnight(addDays(today, 1)))
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await expect(page.getByRole('alert')).toContainText('Dagens plan er utilgjengelig.')
  await expect(morningRoster(page)).toHaveCount(0)
})

test('en åpen fane kan laste gjeldende Fjordgløtt-uke ved ukeskiftet', async ({ page }) => {
  const path = '/api/datasets/fjordglott/state'
  const current = await (await page.request.get(path)).json()
  const monday = localDay(current.week_start)
  const previousMonday = addDays(monday, -7)
  const previousVersion = `${current.dataset.version.split('+')[0]}+${previousMonday}`
  await page.clock.setFixedTime(midnight(addDays(monday, -1)))
  await page.route(`**${path}`, route => route.fulfill({ json: {
    ...current, week_start: midnight(previousMonday).toISOString(), week_end: current.week_start,
    dataset: { ...current.dataset, version: previousVersion },
  } }), { times: 1 })
  await start(page)
  await expect(page.locator('.context')).toContainText(`v${previousVersion}`)
  await expect(button(page, 'Last inn denne uka')).toHaveCount(0)

  await page.clock.setFixedTime(midnight(monday))
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
  await button(page, 'Last inn denne uka').click()
  await expect(page.locator('.context')).toContainText(`v${current.dataset.version}`)
  await expect(button(page, 'Last inn denne uka')).toHaveCount(0)
  const today = page.locator('.header-dates > div').filter({ hasText: 'I dag' }).locator('time')
  await expect(today).toHaveAttribute('datetime', monday)
  await expect(today).toContainText('mandag')
})

// Testene under kommer fra main (Si mer, regelsett og sidepanel) og er tilpasset
// løftet: smal fullversjon er 780 px, hele uka vises fra 1280 px, fraværet startes med «Simuler fravær og søk»,
// og turnusforslaget lages fra «Lag turnusforslag».

test('Si mer forklarer ukeplanen og åpner igjen fra en vurdert fraværsvakt', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 })
  await start(page)
  const { dayShift } = await fjordglottWeek(page)
  const weekTrigger = button(page, 'Si mer om ukeplanen')
  await weekTrigger.click()
  const week = page.getByRole('dialog', { name: 'Forklaring av ukeplanen' })
  await expect(week.getByText(/Ukeplanen dekker \d+ av \d+ plasser/)).toBeVisible()
  await expect(week.getByText(/Scenarioregelsett R1–R5/)).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(weekTrigger).toBeFocused()

  await button(page, 'Lag turnusforslag').click()
  await button(page, 'Si mer om turnusforslaget').click()
  const draft = page.getByRole('dialog', { name: 'Forklaring av turnusforslaget' })
  await expect(draft.getByText(/Generatoren beholder låste tildelinger/)).toBeVisible()
  await draft.getByRole('button', { name: 'Lukk forklaringen' }).click()
  await button(page, 'Forkast forslag').click()

  await openCalendarShift(page, dayShift)
  await button(page, 'Simuler fravær og søk').click()
  await expect(button(page, 'Ring nå')).toBeEnabled()
  await button(page, 'Si mer').click()
  const explanation = page.getByRole('dialog', { name: /^Hvorfor / })
  await expect(explanation.getByText(/registrerte uketimer/)).toBeVisible()
  await expect(explanation.getByText(/Scenarioregelsett R1–R5/)).toBeVisible()
  await expect(explanation.getByText(/Historikken gir kontekst/)).toBeVisible()
  await expect(explanation.getByRole('button', { name: 'Lukk forklaringen' })).toBeInViewport({ ratio: 1 })
  await page.keyboard.press('Escape')
  await button(page, 'Ukesoversikt').click()
  await page.getByRole('button', { name: /^Si mer om fraværet for / }).click()
  await expect(explanation.getByText(/registrerte uketimer/)).toBeVisible()
})

test('Si mer forklarer hvorfor den udekkede vakta mangler en direkte erstatter', async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 844 })
  await start(page)
  await swapDataset(page, 'ingen-direkte')
  await button(page, 'Registrer fravær').click()
  await expect(page.locator('input[name="target"]:checked')).toHaveCount(1)
  await button(page, 'Simuler fravær og søk').click()
  await button(page, 'Si mer').click()
  const explanation = page.getByRole('dialog', { name: 'Forklaring av fraværssøket' })
  await expect(explanation.getByText(/Vakta står fortsatt udekket/)).toBeVisible()
  await expect(explanation.getByText(/Et avvik|Avvik eller mangler/)).toBeVisible()
  await expect(explanation.getByText(/Beregnet standardtekst/)).toBeVisible()
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  await expect(explanation.getByRole('button', { name: 'Lukk forklaringen' })).toBeInViewport({ ratio: 1 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  await page.evaluate(() => { document.documentElement.style.fontSize = '' })
  await explanation.getByRole('button', { name: 'Lukk forklaringen' }).click()
  await expect(button(page, 'Undersøk andre alternativer med grense 1')).toBeEnabled()
})

test('detaljene viser navngitt regelsett med kategori og forbehold for historikk', async ({ page }) => {
  await start(page)
  await swapDataset(page, 'hovedscenario')
  await simulateAbsence(page)
  await search(page, '0')
  await inspect(page, 'A02')
  await expect(page.getByRole('heading', { name: 'Scenarioregelsett R1–R5 · demoscenario fravær' }).first()).toBeVisible()
  await expect(page.getByText('Kategori: Intern scenarioregel').first()).toBeVisible()
  await expect(page.getByText(/Kategori: Forenklet scenarioregel med lovutgangspunkt i arbeidsmiljøloven § 10-8/).first()).toBeVisible()
  await expect(page.getByText(/Tidligere vaktmønstre beviser ikke at en ny tildeling er gjennomførbar/)).toBeVisible()
})

test('innholdet kommer før sidepanelet i smal fullversjon, og panelet står til venstre på PC', async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 800 })
  await start(page)
  await simulateAbsence(page)
  const work = page.locator('.workspace > .work')
  const context = page.locator('.workspace > .context')
  const [workBox, contextBox] = [await work.boundingBox(), await context.boundingBox()]
  expect(workBox!.y).toBeLessThan(contextBox!.y)

  await page.setViewportSize({ width: 1280, height: 800 })
  const [wideWork, wideContext] = [await work.boundingBox(), await context.boundingBox()]
  expect(wideContext!.x).toBeLessThan(wideWork!.x)
  expect(Math.abs(wideContext!.y - wideWork!.y)).toBeLessThan(2)
})
