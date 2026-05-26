import { test, expect } from '@playwright/test'

const BASE_URL = process.env.E2E_FRONTEND_URL || 'http://localhost:3000'

async function login(page: any) {
  await page.goto(`${BASE_URL}/login`)
  await page.locator('input').first().fill('admin')
  await page.locator('input').nth(1).fill('Admin123!')
  await page.locator('button').click()
  await expect(page).not.toHaveURL(/login/, { timeout: 10000 })
}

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
    await expect(page.locator('.ant-message, .ant-alert, [class*="error"]').first()).toBeVisible({ timeout: 5000 })
  })

  test('should login with valid credentials', async ({ page }) => {
    await login(page)
    expect(page.url()).toContain('/dashboard')
  })
})

test.describe('Dashboard Page', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should display dashboard content', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`)
    await expect(page.locator('h1, h2, h3, .ant-card').first()).toBeVisible({ timeout: 5000 })
  })

  test('should have navigation menu', async ({ page }) => {
    await page.goto(`${BASE_URL}/dashboard`)
    const nav = page.locator('nav, [role="navigation"], .sidebar, .menu, .ant-layout-sider')
    await expect(nav.first()).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Customers Page', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should load customers page', async ({ page }) => {
    await page.goto(`${BASE_URL}/customers`)
    await expect(page.locator('.ant-table, .ant-empty, h1, h2').first()).toBeVisible({ timeout: 5000 })
  })

  test('should display customer list or empty state', async ({ page }) => {
    await page.goto(`${BASE_URL}/customers`)
    const table = page.locator('table, .ant-table, [role="table"]')
    const empty = page.locator('.ant-empty, [class*="empty"]')
    await expect(table.first().or(empty.first())).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Conversations Page', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should load conversations page', async ({ page }) => {
    await page.goto(`${BASE_URL}/conversations`)
    await expect(page.locator('.ant-table, .ant-empty, h1, h2, .ant-card').first()).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Workflows Page', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should load workflows page', async ({ page }) => {
    await page.goto(`${BASE_URL}/workflows`)
    await expect(page.locator('.ant-table, .ant-empty, h1, h2, .ant-card').first()).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Analytics Page', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should load analytics page', async ({ page }) => {
    await page.goto(`${BASE_URL}/analytics`)
    await expect(page.locator('.ant-card, h1, h2, canvas').first()).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Settings Page', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should load settings page', async ({ page }) => {
    await page.goto(`${BASE_URL}/settings`)
    await expect(page.locator('.ant-card, .ant-form, h1, h2').first()).toBeVisible({ timeout: 5000 })
  })
})

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('should navigate between pages', async ({ page }) => {
    await page.goto(`${BASE_URL}/customers`)
    expect(page.url()).toContain('/customers')

    await page.goto(`${BASE_URL}/conversations`)
    expect(page.url()).toContain('/conversations')

    await page.goto(`${BASE_URL}/workflows`)
    expect(page.url()).toContain('/workflows')
  })
})
