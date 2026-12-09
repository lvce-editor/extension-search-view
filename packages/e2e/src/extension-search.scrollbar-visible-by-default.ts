import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'extension-search.scrollbar-visible-by-default'

export const test: Test = async ({ expect, ExtensionSearch, Locator }) => {
  // arrange
  await ExtensionSearch.open()

  // act
  await ExtensionSearch.handleInput('@builtin')

  // assert
  const items = Locator('.ExtensionListItem')
  await expect(items).toHaveCount(10)
  const scrollBarThumb = Locator('.Extensions .List .ScrollBarThumb')
  await expect(scrollBarThumb).toHaveCount(1)
  await expect(scrollBarThumb).toHaveCSS('opacity', '1')
}
