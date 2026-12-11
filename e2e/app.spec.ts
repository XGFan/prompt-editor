import { expect, test } from '@playwright/test'

test('loads library panel', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('panel-library').getByRole('button', { name: '新建分组' })).toBeVisible()
})
