export const name = 'viewlet.extensions-more-actions'

/** @type {import('@lvce-editor/test-with-playwright').Test} */
export const test = async ({ expect, ExtensionSearch, KeyBoard, Locator }) => {
  // The menu is rendered before the renderer worker activates its keybindings, so a key
  // pressed right after it appears can still be handled by the Extensions input. Repeat
  // keys that are safe to repeat until the menu reacts.
  const pressUntil = async (key, assertion) => {
    for (let attempt = 1; ; attempt++) {
      await KeyBoard.press(key)
      try {
        await assertion()
        return
      } catch (error) {
        if (attempt === 5) {
          throw error
        }
      }
    }
  }

  await ExtensionSearch.open()
  const moreActions = Locator('.IconButton[title="More Actions"]')
  await expect(moreActions).toBeVisible()
  await moreActions.click()
  const menu = Locator('.Menu')
  await expect(menu).toBeVisible()
  const runningExtensions = menu.locator('.MenuItem', { hasText: 'Show Running Extensions' })
  await expect(runningExtensions).toBeVisible()

  await pressUntil('Escape', () => expect(menu).toBeHidden())

  await moreActions.click()
  await expect(runningExtensions).toBeVisible()
  await pressUntil('ArrowDown', () => expect(menu.locator('.MenuItemFocused')).toHaveText('Show Running Extensions'))
  await KeyBoard.press('Enter')
  await expect(menu).toBeHidden()
  await expect(Locator('.RunningExtensions')).toBeVisible()
}
