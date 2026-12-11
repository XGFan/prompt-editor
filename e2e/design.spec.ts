import { expect, test, type Locator, type Page } from '@playwright/test'

const DESKTOP_HEIGHT = 30
const COARSE_HEIGHT = 44
const TOLERANCE = 0.5

async function expectRowHeights(locators: Locator[], target: number) {
  const heights: number[] = []
  for (const locator of locators) {
    const box = await locator.boundingBox()
    expect(box).not.toBeNull()
    heights.push(box!.height)
  }
  for (const height of heights) {
    expect(Math.abs(height - target)).toBeLessThanOrEqual(TOLERANCE)
  }
  expect(Math.max(...heights) - Math.min(...heights)).toBeLessThanOrEqual(TOLERANCE)
}

async function createLibraryGroup(page: Page, name: string) {
  const library = page.getByTestId('panel-library')
  await library.getByRole('button', { name: '新建分组' }).click()
  await library.getByPlaceholder('分组名称...').fill(name)
  await page.keyboard.press('Enter')
  await expect(library.getByTestId(`library-group-${name}`)).toBeVisible()
}

async function expectControlRows(page: Page, target: number) {
  const library = page.getByTestId('panel-library')
  // 片段库：搜索框与「新建片段」同一行
  await expectRowHeights(
    [library.getByPlaceholder('搜索 设计...'), library.getByRole('button', { name: '新建片段' })],
    target,
  )

  // 成品库：名称输入框，标签输入框与「保存成品」同一行
  await page.getByRole('tab', { name: '成品库' }).click()
  await expectRowHeights(
    [
      page.getByPlaceholder('成品名称...'),
      page.getByPlaceholder('标签 (逗号分隔)'),
      page.getByTestId('saved-prompts-save'),
    ],
    target,
  )
}

test.describe('joy 设计语言', () => {
  test('同一行的输入框与按钮等高（桌面 30px）', async ({ page }) => {
    await page.goto('/')
    await createLibraryGroup(page, '设计')
    await expectControlRows(page, DESKTOP_HEIGHT)
  })

  test('触屏尺寸下同一行控件一起放大（44px）', async ({ page }) => {
    await page.goto('/')
    await page.evaluate(() => document.documentElement.setAttribute('data-pointer', 'coarse'))
    await createLibraryGroup(page, '设计')
    await expectControlRows(page, COARSE_HEIGHT)
  })

  test('键盘聚焦时显示 2px 焦点圈', async ({ page }) => {
    await page.goto('/')
    await createLibraryGroup(page, '设计')
    const library = page.getByTestId('panel-library')
    await library.getByPlaceholder('搜索 设计...').focus()
    await page.keyboard.press('Tab')

    const newPrompt = library.getByRole('button', { name: '新建片段' })
    await expect(newPrompt).toBeFocused()
    await expect(newPrompt).toHaveCSS('outline-style', 'solid')
    await expect(newPrompt).toHaveCSS('outline-width', '2px')
  })
})
