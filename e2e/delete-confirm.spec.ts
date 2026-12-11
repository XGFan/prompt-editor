import { expect, test, type Page } from '@playwright/test'

async function createLibraryGroupWithPrompt(page: Page, groupName: string, content: string) {
  const library = page.getByTestId('panel-library')
  await library.getByRole('button', { name: '新建分组' }).click()
  await library.getByPlaceholder('分组名称...').fill(groupName)
  await page.keyboard.press('Enter')
  await expect(library.getByTestId(`library-group-${groupName}`)).toBeVisible()

  await library.getByRole('button', { name: '新建片段' }).click()
  await page.getByPlaceholder('输入内容...').fill(content)
  await page.getByRole('button', { name: '保存' }).click()
  await expect(library.getByText(content)).toBeVisible()
}

test.describe('删除的原地两步确认', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('片段库分组：点取消保留，再点删除并确认才删除', async ({ page }) => {
    await createLibraryGroupWithPrompt(page, '常用', '用要点回答')
    const row = page.getByTestId('library-group-常用')
    await row.hover()
    await row.getByTitle('菜单').click()

    const deleteButton = row.getByRole('button', { name: '删除', exact: true })
    const deleteBox = await deleteButton.boundingBox()
    await deleteButton.click()

    const cancel = row.getByRole('button', { name: '取消' })
    const confirm = row.getByRole('button', { name: '确认删除' })
    await expect(confirm).toBeVisible()
    await expect(cancel).toBeFocused()
    // 菜单项左对齐，「取消」落在原按钮的左端
    const cancelBox = await cancel.boundingBox()
    const confirmBox = await confirm.boundingBox()
    if (!deleteBox || !cancelBox || !confirmBox) throw new Error('buttons not found')
    expect(cancelBox.x).toBeLessThanOrEqual(deleteBox.x + 8)
    expect(cancelBox.x).toBeLessThan(confirmBox.x)

    await cancel.click()
    await expect(confirm).toHaveCount(0)
    await expect(deleteButton).toBeFocused()
    await expect(row).toBeVisible()

    await deleteButton.click()
    await row.getByRole('button', { name: '确认删除' }).click()
    await expect(page.getByTestId('library-group-常用')).toHaveCount(0)
    await expect(page.getByTestId('library-empty')).toBeVisible()
  })

  test('片段：按 Esc 收起并把焦点还给删除按钮，确认后才删除', async ({ page }) => {
    await createLibraryGroupWithPrompt(page, '常用', '用要点回答')
    const library = page.getByTestId('panel-library')
    const item = library.getByTestId(/^library-item-/).first()
    await item.hover()

    const trash = item.getByTitle('删除', { exact: true })
    const trashBox = await trash.boundingBox()
    await trash.click()

    const cancel = item.getByRole('button', { name: '取消' })
    await expect(cancel).toBeFocused()
    // 操作条右对齐，「取消」落在原来垃圾桶按钮的右端
    const cancelBox = await cancel.boundingBox()
    if (!trashBox || !cancelBox) throw new Error('buttons not found')
    expect(Math.abs(cancelBox.x + cancelBox.width - (trashBox.x + trashBox.width))).toBeLessThanOrEqual(2)

    await page.keyboard.press('Escape')
    await expect(item.getByRole('button', { name: '确认删除' })).toHaveCount(0)
    await expect(trash).toBeFocused()
    await expect(item).toContainText('用要点回答')

    await trash.click()
    await item.getByRole('button', { name: '确认删除' }).click()
    await expect(library.getByTestId(/^library-item-/)).toHaveCount(0)
  })

  test('片段区分组：焦点移到别处就收起，确认后才删除', async ({ page }) => {
    const fragments = page.getByTestId('panel-fragments')
    await fragments.getByRole('button', { name: '新建分组' }).click()
    await fragments.getByPlaceholder('分组名称...').fill('草稿')
    await page.keyboard.press('Enter')

    const group = fragments.getByTestId('fragments-group-草稿')
    await expect(group).toBeVisible()
    await group.hover()
    await group.getByTitle('菜单').click()
    await group.getByRole('button', { name: '删除', exact: true }).click()

    const cancel = group.getByRole('button', { name: '取消' })
    await expect(cancel).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(group.getByRole('button', { name: '确认删除' })).toHaveCount(0)
    await expect(group).toBeVisible()

    await group.getByRole('button', { name: '删除', exact: true }).click()
    await group.getByRole('button', { name: '确认删除' }).click()
    await expect(fragments.getByTestId('fragments-group-草稿')).toHaveCount(0)
  })

  test('成品：点取消保留，再点删除并确认才删除', async ({ page }) => {
    await page.getByRole('tab', { name: '成品库' }).click()
    await page.getByPlaceholder('成品名称...').fill('周报')
    await page.getByTestId('saved-prompts-save').click()

    const item = page.getByTestId(/^saved-prompts-item-/).filter({ hasText: '周报' })
    await expect(item).toBeVisible()
    await item.hover()

    const trash = item.getByTestId(/^saved-prompts-delete-/)
    const trashBox = await trash.boundingBox()
    await trash.click()

    const cancel = item.getByRole('button', { name: '取消' })
    await expect(item.getByRole('button', { name: '确认删除' })).toBeVisible()
    await expect(cancel).toBeFocused()
    // 操作条右对齐，「取消」落在原来垃圾桶按钮的右端
    const cancelBox = await cancel.boundingBox()
    if (!trashBox || !cancelBox) throw new Error('buttons not found')
    expect(Math.abs(cancelBox.x + cancelBox.width - (trashBox.x + trashBox.width))).toBeLessThanOrEqual(2)

    await cancel.click()
    await expect(item.getByRole('button', { name: '确认删除' })).toHaveCount(0)
    await expect(trash).toBeFocused()
    await expect(item).toBeVisible()

    await trash.click()
    await item.getByRole('button', { name: '确认删除' }).click()
    await expect(page.getByTestId(/^saved-prompts-item-/)).toHaveCount(0)
    await expect(page.getByTestId('saved-prompts-empty')).toBeVisible()
  })
})
