import { expect, test } from '@playwright/test'
import { mkdirSync } from 'node:fs'

test('public event directory has honest empty and setup states, not seeded records', async ({ page }) => {
  await page.goto('/events')
  await expect(page.getByRole('heading', { name: 'Find your next moment' })).toBeVisible()
  await expect(page.getByText('The Sound of Douala')).toHaveCount(0)
  await expect(page.getByText('Creative Minds Summit')).toHaveCount(0)
  await expect(page.getByText(/Event listings are not connected yet|No events are published yet/)).toBeVisible()
  await page.getByLabel('Search events').fill('concert')
  await page.getByLabel('City').selectOption('Buea')
  await expect(page.locator('.catalog-card')).toHaveCount(0)
})

test('ticket checkout remains closed and creates no order', async ({ page }) => {
  await page.goto('/checkout?event=unknown-event&quantity=2')
  await expect(page.getByRole('heading', { name: 'Ticket checkout' })).toBeVisible()
  await expect(page.getByText(/No payment is taken, no ticket is reserved, and no order is created/)).toBeVisible()
  await expect(page.getByRole('button', { name: /pay|purchase|reserve/i })).toHaveCount(0)
})

test('category and city routes resolve metadata and unknown routes 404', async ({ page }) => {
  await page.goto('/categories/music')
  await expect(page.getByRole('heading', { name: 'Music events' })).toBeVisible()
  await expect(page.getByText(/Event listings are not connected yet|No events are published yet/)).toBeVisible()
  await page.goto('/cities/bamenda')
  await expect(page.getByRole('heading', { name: 'Events in Bamenda' })).toBeVisible()
  await page.goto('/cities/not-real')
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible()
  await page.goto('/categories/not-real')
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible()
  await page.goto('/not-a-real-page')
  await expect(page.getByRole('heading', { name: '404' })).toBeVisible()
})

test('homepage search hands its query and city to the real event directory', async ({ page }) => {
  await page.goto('/')
  await page.getByLabel('Search events').fill('concert')
  await page.getByLabel('Filter by city').selectOption('Yaoundé')
  await page.getByRole('link', { name: /Browse all/ }).click()
  await expect(page).toHaveURL(/\/events\?/)
  await expect(page.getByRole('heading', { name: 'Find your next moment' })).toBeVisible()
  await expect(page.getByLabel('Search events')).toHaveValue('concert')
  await expect(page.getByLabel('City')).toHaveValue('Yaoundé')
})

test('account pages expose real authentication forms and password reset navigation', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: 'Sign in to Eventia' })).toBeVisible()
  await expect(page.getByLabel('Email address')).toBeVisible()
  await page.getByRole('link', { name: 'Forgot your password?' }).click()
  await expect(page.getByRole('heading', { name: 'Reset your password' })).toBeVisible()
  await page.getByRole('link', { name: 'Back to sign in' }).click()
  await page.getByRole('link', { name: 'Create an account' }).click()
  await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible()
})

test('category and account experiences use local responsive event photography', async ({ page }) => {
  await page.goto('/')
  const homepageCategoryImages = page.locator('.category-photo-tile img')
  await expect(homepageCategoryImages).toHaveCount(5)
  await expect(homepageCategoryImages.first()).toHaveAttribute('src', '/event-imagery/music-1280.jpg')
  await expect(homepageCategoryImages.first()).toHaveAttribute('srcset', /3840w/)

  await page.goto('/categories')
  const directoryImages = page.locator('.directory-photo-tile img')
  await expect(directoryImages).toHaveCount(12)
  const categoryImageSets = await directoryImages.evaluateAll((images) => images.map((image) => image.getAttribute('srcset')))
  expect(new Set(categoryImageSets).size).toBe(12)
  await page.goto('/categories/music')
  await expect(page.locator('.catalog-category-image')).toHaveAttribute('src', '/event-imagery/music-1920.jpg')

  await page.goto('/login')
  await expect(page.locator('.auth-event-art img')).toHaveAttribute('src', '/event-imagery/music-1920.jpg')
  await page.goto('/register')
  await expect(page.locator('.auth-event-art img')).toHaveAttribute('src', '/event-imagery/festival-1920.jpg')
})

test('city imagery covers Cameroon’s ten regions on discovery and landing pages', async ({ page }) => {
  await page.goto('/cities')
  const regionTiles = page.locator('.city-region-tile')
  await expect(regionTiles).toHaveCount(10)
  await expect(page.getByText('More cities')).toBeVisible()
  await expect(page.getByRole('link', { name: /Limbe/ })).toBeVisible()
  await page.getByText('City photo credits and licenses').click()
  await expect(page.getByText(/Ryanvanhuyssteen/)).toBeVisible()
  const regionNames = await regionTiles.locator('.city-region-tile-copy small').allTextContents()
  expect(regionNames).toEqual([
    'Adamaoua (Adamawa)',
    'Centre',
    'Est (East)',
    'Extrême-Nord (Far North)',
    'Littoral',
    'Nord (North)',
    'Nord-Ouest (Northwest)',
    'Sud (South)',
    'Sud-Ouest (Southwest)',
    'Ouest (West)',
  ])
  const imagePaths = await regionTiles.locator('img').evaluateAll((images) => images.map((image) => image.getAttribute('src')))
  expect(new Set(imagePaths).size).toBe(10)
  expect(imagePaths.every((path) => path?.startsWith('/city-imagery/') && path.endsWith('.jpg'))).toBe(true)
  await page.evaluate(async () => {
    const images = Array.from(document.querySelectorAll<HTMLImageElement>('.city-region-tile img'))
    await Promise.all(images.map((image) => {
      image.loading = 'eager'
      return image.decode()
    }))
  })
  expect(await page.evaluate(() => Array.from(document.querySelectorAll<HTMLImageElement>('.city-region-tile img')).every((image) => image.naturalWidth > 0))).toBe(true)

  await page.goto('/cities/garoua')
  await expect(page.locator('.catalog-category-image')).toHaveAttribute('src', '/city-imagery/garoua.jpg')
  await page.goto('/')
  await expect(page.locator('.city-region-card')).toHaveCount(10)
  await expect(page.locator('.city-region-card img').first()).toHaveAttribute('src', '/city-imagery/ngaoundere.jpg')
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['/cities', '/']) {
      await page.goto(route)
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(scrollWidth, `${route} has horizontal overflow at ${width}px`).toBeLessThanOrEqual(width)
    }
  }
})

test('photo-led category and authentication pages fit mobile and desktop viewports', async ({ page }) => {
  for (const width of [360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    for (const route of ['/categories', '/categories/music', '/login', '/register']) {
      await page.goto(route)
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
      expect(scrollWidth, `${route} has horizontal overflow at ${width}px`).toBeLessThanOrEqual(width)
    }
  }
})

test('private workspace routes never expose sample records without backend setup', async ({ page }) => {
  await page.goto('/account')
  await expect(page.getByText(/Account service not connected|Return to your account/).first()).toBeVisible()
  await page.goto('/organizer/dashboard')
  await expect(page.getByText(/Account service not connected|Sign in to Eventia/).first()).toBeVisible()
  await expect(page.getByText('128')).toHaveCount(0)
  await page.goto('/organizer/events')
  await expect(page.getByText('Your event list requires the configured Supabase project and applied event-authoring migrations.')).toBeVisible()
  await page.goto('/organizer/events/create')
  await expect(page.getByText('Event drafts require the configured Supabase project and applied event-authoring migrations.')).toBeVisible()
  await page.goto('/scanner/scan')
  await expect(page.getByText(/Account service not connected|Sign in to Eventia/).first()).toBeVisible()
  await page.goto('/admin/events')
  await expect(page.getByText('Event moderation requires the configured Supabase project and moderation migration.')).toBeVisible()
})

test('mobile homepage navigation opens and links to the event directory', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'Discover', exact: true }).click()
  await expect(page).toHaveURL(/\/events$/)
})

test('captures representative desktop and mobile route screenshots', async ({ page }) => {
  test.setTimeout(120_000)
  mkdirSync('docs/screenshots', { recursive: true })
  await page.goto('/')
  await page.waitForFunction(() => Boolean(document.querySelector('.hero-character canvas')))
  await page.screenshot({ path: 'docs/screenshots/homepage-desktop.png', fullPage: true, caret: 'initial' })
  await page.locator('.hero-character').screenshot({ path: 'docs/screenshots/explorer-character.png', caret: 'initial' })
  await page.locator('#organizers').scrollIntoViewIfNeeded()
  await page.waitForFunction(() => Boolean(document.querySelector('.organizer-character canvas')))
  await page.locator('.organizer-character').screenshot({ path: 'docs/screenshots/organizer-character.png', caret: 'initial' })
  await page.goto('/categories/music')
  await page.screenshot({ path: 'docs/screenshots/category-music.png', fullPage: true, caret: 'initial' })
  await page.goto('/events/sound-of-douala')
  await page.screenshot({ path: 'docs/screenshots/event-detail.png', fullPage: true, caret: 'initial' })
  await page.goto('/organizer/dashboard')
  await page.screenshot({ path: 'docs/screenshots/organizer-dashboard.png', fullPage: true, caret: 'initial' })
  await page.goto('/admin/dashboard')
  await page.screenshot({ path: 'docs/screenshots/admin-dashboard.png', fullPage: true, caret: 'initial' })
  await page.goto('/scanner/scan')
  await page.screenshot({ path: 'docs/screenshots/scanner.png', fullPage: true, caret: 'initial' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.screenshot({ path: 'docs/screenshots/homepage-mobile.png', fullPage: true, caret: 'initial' })
})

test('public discovery stays within the requested viewport widths', async ({ page }) => {
  for (const width of [360, 390, 430, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/events')
    await expect(page.getByRole('heading', { name: 'Find your next moment' })).toBeVisible()
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(width)
  }
})
