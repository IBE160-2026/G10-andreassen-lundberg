import { expect, test } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Hold introen i første bilde så kontrollen ikke avhenger av maskinens hastighet.
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    Element.prototype.animate = function (...args: Parameters<typeof animate>) {
      const animation = animate.apply(this, args)
      if (this.matches('.app-brand, .brand-intro-scrim, [data-brand-tile]')) {
        animation.pause()
        animation.currentTime = 0
      }
      return animation
    }
  })
})

test('mobilintroen animerer vaktruta og slipper gjennom menyaktivering', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.goto('/')
  const header = page.locator('.morning-app .app-header')
  const brand = header.locator('.app-brand')
  await expect(brand).toHaveClass(/is-introducing/)
  await expect(brand.locator('svg')).toBeVisible()
  const bounds = (await brand.boundingBox())!
  const viewport = page.viewportSize()!
  expect(bounds.x).toBeGreaterThanOrEqual(0)
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(viewport.width)
  expect(bounds.y + bounds.height / 2).toBeCloseTo(viewport.height / 2, 0)
  expect(bounds.x + bounds.width / 2).toBeCloseTo(viewport.width / 2, 0)

  const tile = brand.locator('[data-brand-tile]')
  await expect(tile).toHaveCSS('opacity', '0.38')
  const startTransform = await tile.evaluate(element => getComputedStyle(element).transform)
  await tile.evaluate(element => {
    const [animation] = element.getAnimations()
    animation.currentTime = (animation.effect!.getComputedTiming().activeDuration as number) / 2
  })
  await expect(tile).not.toHaveCSS('transform', startTransform)

  // En aktivering kan komme som klikk alene, også når en bruker benytter hjelpemidler.
  await header.getByRole('button', { name: 'Meny', exact: true }).evaluate(trigger => (trigger as HTMLElement).click())
  await expect(header.getByRole('navigation', { name: 'Morgenmeny' })).toBeVisible()
  await expect(brand).not.toHaveClass(/is-introducing/)
  await expect(header.locator('.brand-intro-scrim')).toHaveCSS('opacity', '0')
  await expect(tile).toHaveCSS('opacity', '1')
  await expect(tile).toHaveCSS('transform', 'none')
})

test('logoen holder sentrum mens vaktplanen lastes', async ({ page }) => {
  let releasePlan: () => void = () => {}
  const waiting = new Promise<void>(resolve => { releasePlan = resolve })
  await page.route('**/api/datasets/fjordglott/state', async route => {
    const response = await route.fetch()
    await waiting
    await route.fulfill({ response })
  })
  await page.goto('/')
  const brand = page.locator('.app-brand:visible')
  await expect(brand).toHaveClass(/is-introducing/)
  const centered = (await brand.boundingBox())!
  releasePlan()
  await expect(page.getByRole('button', { name: 'Registrer fravær' })).toBeVisible()
  const withPlan = (await brand.boundingBox())!
  expect(withPlan.x).toBeCloseTo(centered.x, 0)
  expect(withPlan.y).toBeCloseTo(centered.y, 0)
})

test('vaktruta lander før logoen glir opp og avsluttes', async ({ page }) => {
  await page.goto('/')
  const brand = page.locator('.app-brand:visible')
  await expect(brand).toHaveClass(/is-introducing/)
  const tile = brand.locator('[data-brand-tile]')
  const tileDuration = await tile.evaluate(element => Number(element.getAnimations()[0].effect!.getComputedTiming().activeDuration))
  const centered = (await brand.boundingBox())!.y

  await page.evaluate(duration => {
    for (const animation of document.getAnimations()) animation.currentTime = duration - 1
  }, tileDuration)
  expect((await brand.boundingBox())!.y).toBeCloseTo(centered, 0)

  await page.evaluate(duration => {
    for (const animation of document.getAnimations()) animation.currentTime = duration + 100
  }, tileDuration)
  await expect(tile).toHaveCSS('transform', 'none')
  expect((await brand.boundingBox())!.y).toBeLessThan(centered)

  await page.evaluate(() => {
    for (const animation of document.getAnimations()) animation.play()
  })
  await expect(brand).not.toHaveClass(/is-introducing/)
  await expect(page.locator('.brand-intro-scrim')).toHaveCSS('opacity', '0')
  expect((await brand.boundingBox())!.y).toBeLessThan(40)
})

test('visningsbytte slipper gjennom første klikk og spiller introen én gang', async ({ page }) => {
  await page.goto('/')
  const brand = page.locator('.app-brand:visible')
  const button = page.getByRole('button', { name: 'Vis mobilvisning' })
  await expect(button).toBeVisible()
  await expect(brand).toHaveClass(/is-introducing/)
  const bounds = (await button.boundingBox())!
  await page.mouse.click(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2)
  await expect(page.getByRole('heading', { name: /^På jobb / })).toBeVisible()
  await expect(brand).toBeVisible()
  await expect(brand).not.toHaveClass(/is-introducing/)
  await expect(brand.getByText('Beslutningsstøtte ved fravær')).toHaveCount(0)

  await page.getByRole('button', { name: 'Meny', exact: true }).click()
  await page.getByRole('button', { name: 'Tilbake til fullversjon' }).click()
  await expect(button).toBeVisible()
  await expect(brand).not.toHaveClass(/is-introducing/)
})

test('flytting av tastaturfokus avslutter introen', async ({ page }) => {
  await page.goto('/')
  const brand = page.locator('.app-brand:visible')
  await expect(brand).toHaveClass(/is-introducing/)
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Hopp til innhold' })).toBeFocused()
  await expect(brand).not.toHaveClass(/is-introducing/)

  await page.reload()
  await expect(brand).toHaveClass(/is-introducing/)
  const title = page.getByRole('heading', { name: 'Ukesoversikt' })
  await title.focus()
  await expect(title).toBeFocused()
  await expect(brand).not.toHaveClass(/is-introducing/)
})

test('redusert bevegelse viser arbeidsflaten direkte', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.app-brand:visible')).toBeVisible()
  await expect(page.locator('.app-brand:visible')).not.toHaveClass(/is-introducing/)
  await expect(page.locator('.app-brand:visible [data-brand-tile]')).toHaveCSS('opacity', '1')
  await expect(page.locator('.app-brand:visible [data-brand-tile]')).toHaveCSS('transform', 'none')
  await expect(page.getByRole('button', { name: 'Registrer fravær' })).toBeVisible()
})

test('nettleserfanen viser det samme vaktrutemerket som toppfeltet', async ({ page }) => {
  await page.goto('/')
  const icon = page.locator('link[rel="icon"]')
  await expect(icon).toHaveAttribute('href', '/favicon.svg')
  const response = await page.request.get('/favicon.svg')
  expect(response.ok()).toBe(true)
  expect(response.headers()['content-type']).toContain('image/svg+xml')
  const loaded = await response.text()
  const sameMark = await page.locator('.app-brand:visible svg').evaluate((mark, svg) => {
    const template = document.createElement('template')
    template.innerHTML = svg.trim()
    return mark.isEqualNode(template.content.firstElementChild)
  }, loaded)
  expect(sameMark).toBe(true)
})

test('navnet får plass på én linje ved 280 px', async ({ page }) => {
  await page.setViewportSize({ width: 280, height: 780 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const brand = page.locator('.morning-app .app-brand')
  await expect(brand).toBeVisible()
  const lines = await brand.locator('.wordmark').evaluate(wordmark => {
    const range = document.createRange()
    range.selectNodeContents(wordmark)
    return range.getClientRects().length
  })
  expect(lines).toBe(1)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(280)
})

test('større tekst gir plass til logo og meny', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => { document.documentElement.style.fontSize = '32px' })
  })
  await page.goto('/')
  const brand = page.locator('.morning-app .app-brand')
  const menu = page.getByRole('button', { name: 'Meny', exact: true })
  const bounds = (await brand.boundingBox())!
  expect(bounds.height).toBeLessThanOrEqual(100)
  const brandBottom = bounds.y + bounds.height
  const menuTop = (await menu.boundingBox())!.y
  expect(brandBottom).toBeLessThan(menuTop)
  await menu.click()
  await expect(page.getByRole('navigation', { name: 'Morgenmeny' })).toBeVisible()
})

test('morgenmenyen kan lukkes med Escape eller trykk utenfor', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Meny', exact: true })
  const navigation = page.getByRole('navigation', { name: 'Morgenmeny' })
  await menu.press('Enter')
  await expect(navigation).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(navigation.getByRole('button', { name: /^(Dagens bemanning|Bemanning på demodagen)$/ })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(navigation).toBeHidden()
  await expect(menu).toBeFocused()
  await menu.click()
  await expect(navigation).toBeVisible()
  await page.getByRole('heading', { level: 1 }).click({ position: { x: 4, y: 8 } })
  await expect(navigation).toBeHidden()
})
