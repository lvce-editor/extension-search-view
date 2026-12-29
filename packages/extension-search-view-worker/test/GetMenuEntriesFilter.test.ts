import { beforeEach, expect, test } from '@jest/globals'
import type { ContextMenuProps } from '../src/parts/ContextMenuProps/ContextMenuProps.ts'
import { commandMap } from '../src/parts/CommandMap/CommandMap.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as ExtensionSearchViewStates from '../src/parts/ExtensionSearchViewStates/ExtensionSearchViewStates.ts'
import { getMenuEntries2 } from '../src/parts/GetMenuEntries2/GetMenuEntries2.ts'
import { getMenuEntriesFilter } from '../src/parts/GetMenuEntriesFilter/GetMenuEntriesFilter.ts'
import { getMenuIds } from '../src/parts/GetMenuIds/GetMenuIds.ts'
import * as MenuItemFlags from '../src/parts/MenuItemFlags/MenuItemFlags.ts'

beforeEach(() => {
  ExtensionSearchViewStates.clear()
})

test('returns array with filter menu entries', () => {
  const menuEntries = getMenuEntriesFilter()
  expect(menuEntries).toBeDefined()
})

test('simple filter entries execute registered extension view commands', () => {
  const registeredCommands = new Set(Object.keys(commandMap).map((command) => `Extensions.${command.slice(command.indexOf('.') + 1)}`))
  const simpleFilterCommands = getMenuEntriesFilter()
    .filter((entry) => entry.flags === MenuItemFlags.None)
    .map((entry) => entry.command)

  expect(simpleFilterCommands).toHaveLength(12)
  expect(simpleFilterCommands.every((command) => command.startsWith('Extensions.'))).toBe(true)
  expect(simpleFilterCommands.every((command) => registeredCommands.has(command))).toBe(true)
})

test.each([
  ['filterByFeatured', '@featured'],
  ['filterByMcpServers', '@mcpservers'],
  ['filterByMostPopular', '@most-popular'],
  ['filterByRecentlyPublished', '@recentlypublished'],
  ['filterByRecommended', '@recommended'],
  ['filterByInstalled', '@installed'],
  ['filterByUpdates', '@outdated'],
  ['filterByBuiltin', '@builtin'],
  ['filterByLinked', '@linked'],
  ['filterByEnabled', '@enabled'],
  ['filterByDisabled', '@disabled'],
  ['filterByWorkspaceUnsupported', '@workspaceunsupported'],
])('%s applies %s', async (id, expectedValue) => {
  const state = { ...createDefaultState(), uid: 123 }
  const { uid } = state
  ExtensionSearchViewStates.set(uid, state, state)
  const command = commandMap[`SearchExtensions.${id}` as keyof typeof commandMap] as (uid: number) => Promise<void>

  await command(uid)

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.searchValue).toBe(expectedValue)
})

test('category submenu uses a registered menu and exposes executable category filters', async () => {
  const category = getMenuEntriesFilter().find((entry) => entry.label === 'Category')!
  expect(getMenuIds()).toContain(category.id)
  const state = { ...createDefaultState(), uid: 123 }
  const { uid } = state
  const options = category.args![0] as ContextMenuProps
  expect(options).toMatchObject({ subMenu: 'category' })
  const entries = getMenuEntries2(state, options)
  expect(entries).toHaveLength(20)
  expect(entries.map((entry) => entry.label)).toContain('AI')
  expect(entries.map((entry) => entry.label)).toContain('SCM Providers')
  expect(entries.map((entry) => entry.label)).toContain('Themes')
  expect(entries.map((entry) => entry.label)).toContain('Programming Languages')
  for (const entry of entries) {
    ExtensionSearchViewStates.set(uid, state, state)
    expect(entry.command).toBe('Extensions.filterByCategory')
    const command = commandMap['SearchExtensions.filterByCategory']
    await command(uid, entry.args![0] as string)
    expect(ExtensionSearchViewStates.get(uid).newState.searchValue).toBe(entry.args![0])
  }
})
