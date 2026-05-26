import { test, expect } from '@playwright/test'

test.describe('Login Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login')
  })

  test('shows login form', async ({ page }) => {
    await expect(page.locator('input[id="login_username"], input[placeholder="用户名"]')).toBeVisible()
    await expect(page.locator('input[id="login_password"], input[type="password"]')).toBeVisible()
    await expect(page.locator('button:has-text("登")')).toBeVisible()
  })

  test('login with valid credentials', async ({ page }) => {
    await page.fill('input[id="login_username"], input[placeholder="用户名"]', 'admin')
    await page.fill('input[id="login_password"], input[type="password"]', 'Admin123!')
    await page.click('button:has-text("登")')

    // Should redirect to dashboard
    await expect(page).not.toHaveURL(/login/)
  })

  test('login with invalid credentials shows error', async ({ page }) => {
    await page.fill('input[id="login_username"], input[placeholder="用户名"]', 'admin')
    await page.fill('input[id="login_password"], input[type="password"]', 'wrong')
    await page.click('button:has-text("登")')

    // Should show error message
    const errorMsg = page.locator('.ant-message-error, [class*="error"]').first()
    await expect(errorMsg).toBeVisible({ timeout: 5000 })
  })
})
