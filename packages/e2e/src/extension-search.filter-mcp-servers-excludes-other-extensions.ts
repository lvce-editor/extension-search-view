import type { Test } from '@lvce-editor/test-with-playwright'

export const test: Test = async ({ expect, ExtensionSearch, Locator }) => {
  // arrange
  await ExtensionSearch.open()
  await ExtensionSearch.handleInput('linked')
  const items = Locator('.Extensions .ExtensionListItem')
  await expect(items).toHaveCount(1)

  // act
  await ExtensionSearch.handleInput('linked @mcpservers')

  // assert
  await expect(items).toHaveCount(0)
}
