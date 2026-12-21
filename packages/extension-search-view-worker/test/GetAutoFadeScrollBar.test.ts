import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import { getAutoFadeScrollBar } from '../src/parts/GetAutoFadeScrollBar/GetAutoFadeScrollBar.ts'

test('getAutoFadeScrollBar reads the extensions.autoFadeScrollBar preference', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get'() {
      return true
    },
  })
  expect(await getAutoFadeScrollBar()).toBe(true)
  expect(mockRpc.invocations).toStrictEqual([['Preferences.get', 'extensions.autoFadeScrollBar']])
})

test.each([
  { name: 'false', value: false },
  { name: 'undefined', value: undefined },
  { name: 'null', value: null },
  { name: 'a string', value: 'true' },
  { name: 'a number', value: 1 },
] as const)('getAutoFadeScrollBar defaults to false when the preference is $name', async ({ value }) => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get'() {
      return value
    },
  })
  expect(await getAutoFadeScrollBar()).toBe(false)
  expect(mockRpc.invocations).toHaveLength(1)
})

test('getAutoFadeScrollBar defaults to false when the preference cannot be read', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Preferences.get'() {
      throw new Error('preferences unavailable')
    },
  })
  expect(await getAutoFadeScrollBar()).toBe(false)
  expect(mockRpc.invocations).toHaveLength(1)
})
