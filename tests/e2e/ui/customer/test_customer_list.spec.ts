import { test, expect } from '@playwright/test'

test.describe('Customer List', () => {
  test.beforeEach(async ({ page }) => {
    // Login first
    await page.goto('/login')
    await page.fill('input[id="login_username"], input[placeholder="用户名"]', 'admin')
    await page.fill('input[id="login_password"], input[type="password"]', 'Admin123!')
    await page.click('button:has-text("登")')
    await expect(page).not.toHaveURL(/login/)
  })

  test('navigates to customer list', async ({ page }) => {
    await page.goto('/customers')
    await expect(page.locator('text=Customers')).toBeVisible()
  })

  test('customer list loads data', async ({ page }) => {
    await page.goto('/customers')
    // Wait for table or empty state to appear
    await expect(
      page.locator('.ant-table, .ant-empty, [class*="customer"]').first()
    ).toBeVisible({ timeout: 10000 })
  })
})
