import type { Test } from '@lvce-editor/test-with-playwright'

// Requires the extensions view, extension host, and the extension data fixture used by this case.
export const skip = 1

export const test: Test = async ({ expect, ExtensionSearch, Locator }) => {
  // arrange
  await ExtensionSearch.open()

  // act
  await ExtensionSearch.handleInput('@deprecated')

  // assert
  const sideBarTitle = Locator('.SideBarTitleAreaTitle')
  await expect(sideBarTitle).toHaveText('Extensions: Deprecated')
}
