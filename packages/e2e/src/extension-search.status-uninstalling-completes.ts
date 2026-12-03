import type { Test } from '@lvce-editor/test-with-playwright'

export const test: Test = async ({ expect, ExtensionSearch, Locator }) => {
  // arrange
  const extensionId = 'builtin.theme-atom-one-dark'
  await ExtensionSearch.open()
  await ExtensionSearch.handleInput(`@id:${extensionId}`)

  // act
  await ExtensionSearch.setExtensionStatus(extensionId, 'uninstalling', false)

  // assert
  const buttons = Locator('.ExtensionListItem .ExtensionActionButton')
  await expect(buttons).toHaveCount(1)
  const firstButton = buttons.nth(0)
  await expect(firstButton).toHaveText('Uninstalling')
  await expect(firstButton).toHaveAttribute('disabled', '')

  // act
  await ExtensionSearch.setExtensionStatus(extensionId, 'not-installed', false)

  // assert
  await expect(buttons).toHaveCount(1)
  await expect(firstButton).toHaveText('Install')
  await expect(firstButton).toHaveAttribute('disabled', null)
  const name = Locator('.ExtensionListItemName')
  await expect(name).toHaveText('Atom One Dark Theme')
}
