import { expect, test } from '@jest/globals'
import { MenuEntryId } from '@lvce-editor/constants'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { State } from '../src/parts/State/State.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleClickFilter } from '../src/parts/HandleClickFilter/HandleClickFilter.ts'

test('returns state unchanged', async () => {
  const state: State = {
    ...createDefaultState(),
    headerHeight: 41,
    uid: 123,
    width: 300,
    x: 100,
    y: 200,
  }
  using mockRpc = RendererWorker.registerMockRpc({
    'ContextMenu.show2'() {},
  })
  const result = await handleClickFilter(state)
  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([
    ['ContextMenu.show2', 123, MenuEntryId.ExtensionSearchFilter, 460, 241, { menuId: MenuEntryId.ExtensionSearchFilter, openSubMenuToLeft: true }],
  ])
})

test('returns state with modified searchValue unchanged', async () => {
  const state: State = {
    ...createDefaultState(),
    searchValue: 'test search',
    uid: 456,
    x: 50,
    y: 75,
  }
  using mockRpc = RendererWorker.registerMockRpc({
    'ContextMenu.show2'() {},
  })
  const result = await handleClickFilter(state)
  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([
    ['ContextMenu.show2', 456, MenuEntryId.ExtensionSearchFilter, 110, 75, { menuId: MenuEntryId.ExtensionSearchFilter, openSubMenuToLeft: true }],
  ])
})

test('returns state with items unchanged', async () => {
  const state: State = {
    ...createDefaultState(),
    items: [
      {
        builtin: false,
        categories: [],
        description: 'test-description',
        disabled: false,
        downloadCount: 'n/a',
        icon: 'test-icon',
        id: 'test-extension',
        linked: false,
        name: 'Test Extension',
        publisher: 'test-publisher',
        rating: 'n/a',
        size: 1000,
        status: '',
        updatedDate: 1_000_000,
        uri: 'test-uri',
      },
    ],
    uid: 789,
    x: 0,
    y: 0,
  }
  using mockRpc = RendererWorker.registerMockRpc({
    'ContextMenu.show2'() {},
  })
  const result = await handleClickFilter(state)
  expect(result).toBe(state)
  expect(mockRpc.invocations).toStrictEqual([
    ['ContextMenu.show2', 789, MenuEntryId.ExtensionSearchFilter, 60, 0, { menuId: MenuEntryId.ExtensionSearchFilter, openSubMenuToLeft: true }],
  ])
})
