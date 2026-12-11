import { expect, test, type Page } from '@playwright/test'

// 宿主页只引 dist-sdk/index.js 与 dist-sdk/style.css（global-setup 先跑 build:sdk），宿主有自己的 Tailwind
const HOST_URL = '/e2e/fixtures/sdk-host/index.html'

// 在 SDK 根节点里放一个探针，读出 joy 变量解析后的计算值
const resolveInRoot = (page: Page, property: 'fontFamily' | 'backgroundColor' | 'borderRadius', token: string) =>
  page.getByTestId('sdk-editor-root').evaluate(
    (el, [prop, name]) => {
      const probe = document.createElement('div')
      probe.style.setProperty(prop, `var(${name})`)
      el.append(probe)
      const value = getComputedStyle(probe).getPropertyValue(prop)
      probe.remove()
      return value
    },
    [property.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`), token] as const,
  )

test.describe('SDK 打包产物嵌入宿主页', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('SDK 样式不覆盖宿主的同名工具类', async ({ page }) => {
    await page.goto(HOST_URL)
    await expect(page.getByTestId('sdk-editor-root')).toBeVisible()

    const columns = await page
      .getByTestId('host-grid')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
    const direction = await page.getByTestId('host-row').evaluate((el) => getComputedStyle(el).flexDirection)
    expect({ columns, direction }).toEqual({ columns: 6, direction: 'row' })
  })

  test('SDK 根节点内用 joy 字体与 joy 变量', async ({ page }) => {
    await page.goto(HOST_URL)
    const root = page.getByTestId('sdk-editor-root')
    await expect(root).toBeVisible()

    const joyFont = await resolveInRoot(page, 'fontFamily', '--joy-font-sans')
    expect(joyFont).toContain('PingFang SC')
    await expect(root.getByText('片段区')).toHaveCSS('font-family', joyFont)

    const joyBgSubtle = await resolveInRoot(page, 'backgroundColor', '--joy-bg-subtle')
    expect(joyBgSubtle).not.toBe('rgba(0, 0, 0, 0)')
    await expect(root).toHaveCSS('background-color', joyBgSubtle)
  })

  test('toast 在作用域内，有背景与圆角', async ({ page }) => {
    await page.goto(HOST_URL)
    const library = page.getByTestId('panel-library')
    await library.getByRole('button', { name: '新建分组' }).click()
    await library.getByPlaceholder('分组名称...').fill('常用')
    await page.keyboard.press('Enter')

    const toast = page.getByRole('alert').filter({ hasText: '创建失败 (名称重复?)' })
    await expect(toast).toBeVisible()
    await expect(toast).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
    await expect(toast).toHaveCSS('border-radius', await resolveInRoot(page, 'borderRadius', '--joy-radius-lg'))
  })

  test('宿主自带 joy 变量时，html 设 data-pointer="coarse" 后宿主控件放大到 44px', async ({ page }) => {
    await page.goto(`${HOST_URL}?hostTokens=1`)
    await expect(page.getByTestId('sdk-editor-root')).toBeVisible()
    await page.evaluate(() => document.documentElement.setAttribute('data-pointer', 'coarse'))

    await expect(page.getByTestId('host-save')).toHaveCSS('height', '44px')
  })

  for (const width of [1296, 1100]) {
    test(`容器 ${width}px 时右栏不超出容器、中栏不窄于 360、宿主底栏可见`, async ({ page }) => {
      await page.goto(`${HOST_URL}?editorWidth=${width}`)
      await expect(page.getByTestId('sdk-editor-root')).toBeVisible()

      const dialog = await page.getByTestId('host-dialog').boundingBox()
      if (!dialog) throw new Error('host-dialog not found')
      expect(dialog.width).toBe(width)

      const library = await page.getByTestId('panel-library').boundingBox()
      const text = await page.getByTestId('panel-text').boundingBox()
      if (!library || !text) throw new Error('SDK panels not found')
      expect(library.x + library.width).toBeLessThanOrEqual(dialog.x + dialog.width)
      expect(text.width).toBeGreaterThanOrEqual(360)

      const save = page.getByTestId('host-save')
      await expect(save).toBeVisible()
      const saveBox = await save.boundingBox()
      if (!saveBox) throw new Error('host-save not found')
      expect(saveBox.y + saveBox.height).toBeLessThanOrEqual(dialog.y + dialog.height)
    })
  }
})
