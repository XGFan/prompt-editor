import { expect, test } from '@playwright/test'

test('loads library panel', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('panel-library').getByRole('button', { name: '新建分组' })).toBeVisible()
})

test('Cmd/Ctrl+F 聚焦片段库搜索框', async ({ page }) => {
  await page.goto('/')
  const library = page.getByTestId('panel-library')
  await library.getByRole('button', { name: '新建分组' }).click()
  await library.getByPlaceholder('分组名称...').fill('常用')
  await page.keyboard.press('Enter')

  const search = library.getByPlaceholder('搜索 常用...')
  await expect(search).toBeVisible()
  await page.getByTestId('panel-fragments').getByText('片段区').click()
  await expect(search).not.toBeFocused()

  await page.keyboard.press('ControlOrMeta+f')
  await expect(search).toBeFocused()
})
