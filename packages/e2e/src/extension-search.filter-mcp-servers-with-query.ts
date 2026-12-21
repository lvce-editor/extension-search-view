import type { Test } from '@lvce-editor/test-with-playwright'

export const test: Test = async ({ expect, ExtensionSearch, Locator }) => {
  // arrange
  await ExtensionSearch.open()

  // act
  await ExtensionSearch.handleInput('@mcpservers server')

  // assert
  const items = Locator('.Extensions .ExtensionListItem')
  await expect(items).toHaveCount(1)
  const firstItem = items.nth(0)
  const name = firstItem.locator('.ExtensionListItemName')
  await expect(name).toHaveText('MCP Server Test Extension')
}
