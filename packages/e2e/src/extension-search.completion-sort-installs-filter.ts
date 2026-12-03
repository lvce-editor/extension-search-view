import type { Test } from '@lvce-editor/test-with-playwright'

export const test: Test = async ({ expect, ExtensionSearch, Locator }) => {
  // arrange
  await ExtensionSearch.open()
  await ExtensionSearch.clearSearchResults()

  // act
  await ExtensionSearch.handleInput('@sort', 1, 5)

  // assert
  const items = Locator('.ExtensionSearchCompletionItem')
  const secondItem = items.nth(1)
  await expect(items).toHaveCount(2)
  const firstItem = items.nth(0)
  await expect(firstItem).toHaveText('@sort:installs')
  await expect(secondItem).toHaveText('@workspaceunsupported')
}
