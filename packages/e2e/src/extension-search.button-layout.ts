import type { Test } from '@lvce-editor/test-with-playwright'

export const test: Test = async ({ expect, ExtensionSearch, Locator }) => {
  // arrange
  const extensionId = 'builtin.theme-atom-one-dark'
  await ExtensionSearch.open()
  const query = `@id:${extensionId}`
  await ExtensionSearch.handleInput(query, 1, query.length)

  // act
  await ExtensionSearch.setExtensionStatus(extensionId, 'enabled', false)

  // assert
  const footer = Locator('.ExtensionListItemFooter')
  // Chromium 158 and later report flex-end as flow-end.
  await expect(footer).toHaveCSS('justify-content', 'flow-end')
  await expect(footer).toHaveCSS('padding-right', '2px')

  const author = Locator('.ExtensionListItemAuthorName')
  await expect(author).toHaveCSS('flex-grow', '1')

  const actions = Locator('.ExtensionActions')
  await expect(actions).toHaveCSS('display', 'flex')
  await expect(actions).toHaveCSS('gap', '6px')

  const buttons = Locator('.ExtensionListItemActionManage')
  await expect(buttons).toHaveCount(1)
}
