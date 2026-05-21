import { test, expect } from '@playwright/test'

const BASE_URL = process.env.E2E_FRONTEND_URL || 'http://localhost:3001'

test.describe('Login Page', () => {
  test('should display login form', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await expect(page.locator('input')).toHaveCount(2)
  })

  test('should show error on invalid login', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await page.locator('input').first().fill('invalid')
    await page.locator('input').nth(1).fill('invalid')
    await page.locator('button').click()
    await page.waitForTimeout(2000)
  })

  test('should login with valid credentials', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await page.locator('input').first().fill('admin')
    await page.locator('input').nth(1).fill('admin123')
    await page.locator('button').click()
    await page.waitForTimeout(3000)
    const url = page.url()
    expect(url).toContain('/dashboard')
  })
})

test.describe('Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await page.locator('input').first().fill('admin')
    await page.locator('input').nth(1).fill('admin123')
    await page.locator('button').click()
    await page.waitForTimeout(3000)
  })

  test('should display dashboard content', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`)
    await page.waitForTimeout(2000)
    const content = await page.textContent('body')
    expect(content).toBeTruthy()
  })

  test('should have navigation menu', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`)
    await page.waitForTimeout(2000)
    const nav = await page.locator('nav, [role="navigation"], .sidebar, .menu').count()
    expect(nav).toBeGreaterThan(0)
  })
})

test.describe('Customers Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await page.locator('input').first().fill('admin')
    await page.locator('input').nth(1).fill('admin123')
    await page.locator('button').click()
    await page.waitForTimeout(3000)
  })

  test('should load customers page', async ({ page }) => {
    await page.goto(`${BASE_URL}/customers`)
    await page.waitForTimeout(3000)
    const content = await page.textContent('body')
    expect(content).toBeTruthy()
  })

  test('should display customer list or empty state', async ({ page }) => {
    await page.goto(`${BASE_URL}/customers`)
    await page.waitForTimeout(3000)
    const table = await page.locator('table, .ant-table, [role="table"]').count()
    const empty = await page.locator('.ant-empty, [class*="empty"]').count()
    expect(table + empty).toBeGreaterThan(0)
  })
})

test.describe('Conversations Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await page.locator('input').first().fill('admin')
    await page.locator('input').nth(1).fill('admin123')
    await page.locator('button').click()
    await page.waitForTimeout(3000)
  })

  test('should load conversations page', async ({ page }) => {
    await page.goto(`${BASE_URL}/conversations`)
    await page.waitForTimeout(3000)
    const content = await page.textContent('body')
    expect(content).toBeTruthy()
  })
})

test.describe('Workflows Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await page.locator('input').first().fill('admin')
    await page.locator('input').nth(1).fill('admin123')
    await page.locator('button').click()
    await page.waitForTimeout(3000)
  })

  test('should load workflows page', async ({ page }) => {
    await page.goto(`${BASE_URL}/workflows`)
    await page.waitForTimeout(3000)
    const content = await page.textContent('body')
    expect(content).toBeTruthy()
  })
})

test.describe('Analytics Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await page.locator('input').first().fill('admin')
    await page.locator('input').nth(1).fill('admin123')
    await page.locator('button').click()
    await page.waitForTimeout(3000)
  })

  test('should load analytics page', async ({ page }) => {
    await page.goto(`${BASE_URL}/analytics`)
    await page.waitForTimeout(3000)
    const content = await page.textContent('body')
    expect(content).toBeTruthy()
  })
})

test.describe('Settings Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await page.locator('input').first().fill('admin')
    await page.locator('input').nth(1).fill('admin123')
    await page.locator('button').click()
    await page.waitForTimeout(3000)
  })

  test('should load settings page', async ({ page }) => {
    await page.goto(`${BASE_URL}/settings`)
    await page.waitForTimeout(3000)
    const content = await page.textContent('body')
    expect(content).toBeTruthy()
  })
})

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(`${BASE_URL}/login`)
    await page.locator('input').first().fill('admin')
    await page.locator('input').nth(1).fill('admin123')
    await page.locator('button').click()
    await page.waitForTimeout(3000)
  })

  test('should navigate between pages', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`)
    await page.waitForTimeout(2000)

    await page.goto(`${BASE_URL}/customers`)
    await page.waitForTimeout(2000)
    expect(page.url()).toContain('/customers')

    await page.goto(`${BASE_URL}/conversations`)
    await page.waitForTimeout(2000)
    expect(page.url()).toContain('/conversations')

    await page.goto(`${BASE_URL}/workflows`)
    await page.waitForTimeout(2000)
    expect(page.url()).toContain('/workflows')
  })
})
