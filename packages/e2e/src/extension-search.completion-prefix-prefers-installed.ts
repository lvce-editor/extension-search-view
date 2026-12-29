import type { Test } from '@lvce-editor/test-with-playwright'

export const test: Test = async ({ expect, ExtensionSearch, Locator }) => {
  // arrange
  await ExtensionSearch.open()
  await ExtensionSearch.clearSearchResults()

  // act
  await ExtensionSearch.handleInput('@in', 1, 3)

  // assert
  const items = Locator('.ExtensionSearchCompletionItem')
  await expect(items).toHaveCount(2)
  const firstItem = items.nth(0)
  const secondItem = items.nth(1)
  await expect(firstItem).toHaveText('@installed')
  await expect(secondItem).toHaveText('@sort:installs')
  const focusedItem = Locator('.ExtensionSearchCompletionItemFocused')
  await expect(focusedItem).toHaveCount(1)
  await expect(focusedItem).toHaveText('@installed')
}
