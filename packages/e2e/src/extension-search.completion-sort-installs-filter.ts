import type { Test } from '@lvce-editor/test-with-playwright'

export const test: Test = async ({ expect, ExtensionSearch, Locator }) => {
  // arrange
  await ExtensionSearch.open()
  await ExtensionSearch.clearSearchResults()

  // act
  await ExtensionSearch.handleInput('@sort', 1, 5)

  // assert
  const items = Locator('.ExtensionSearchCompletionItem')
  await expect(items).toHaveCount(1)
  const firstItem = items.nth(0)
  await expect(firstItem).toHaveText('@sort:installs')
}
