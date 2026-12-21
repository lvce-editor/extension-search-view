import { beforeEach, expect, test } from '@jest/globals'
import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { State } from '../src/parts/State/State.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as ExtensionSearchViewStates from '../src/parts/ExtensionSearchViewStates/ExtensionSearchViewStates.ts'
import * as ViewletExtensionsStrings from '../src/parts/ExtensionStrings/ExtensionStrings.ts'
import { handleInputWithContext } from '../src/parts/HandleInput/HandleInput.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'
import { normalizeExtensions } from '../src/parts/NormalizeExtensions/NormalizeExtensions.ts'
import { Remote, Web } from '../src/parts/PlatformType/PlatformType.ts'

beforeEach(() => {
  ExtensionSearchViewStates.clear()
})

const sampleExtension = {
  description: 'sample description',
  id: 'sample.extension',
  name: 'Sample Extension',
  publisher: 'sample',
}

const installedExtension = {
  description: 'installed with the cli',
  id: 'claude.extension',
  name: 'Claude Extension',
  publisher: 'test',
}

const uidGenerator = { value: 1000 }

const setupView = (platform: number, allExtensions: readonly unknown[]): number => {
  const uid = ++uidGenerator.value
  const state: State = {
    ...createDefaultState(),
    allExtensions: normalizeExtensions(allExtensions, platform, ''),
    height: 500,
    platform,
    uid,
    width: 500,
  }
  ExtensionSearchViewStates.set(uid, state, state)
  return uid
}

const search = (uid: number, value: string): Promise<void> => {
  const inputCommand = ExtensionSearchViewStates.wrapAsyncCommand(handleInputWithContext)
  return inputCommand(uid, value, InputSource.Script)
}

const getItemIds = (uid: number): readonly string[] => {
  const { newState } = ExtensionSearchViewStates.get(uid)
  return newState.items.map((item) => item.id)
}

test('search shows an extension installed by another process', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges'(): boolean {
      return true
    },
    'Extensions.getAllExtensions'(): readonly unknown[] {
      return [sampleExtension, installedExtension]
    },
  })
  const uid = setupView(Remote, [sampleExtension])

  await search(uid, 'claude')

  expect(getItemIds(uid)).toStrictEqual(['claude.extension'])
  expect(ExtensionSearchViewStates.get(uid).newState.allExtensions).toHaveLength(2)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.checkForExtensionChanges'], ['Extensions.getAllExtensions', '', Remote]])
})

test('search keeps loaded extensions when nothing changed', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges'(): boolean {
      return false
    },
  })
  const uid = setupView(Remote, [sampleExtension])

  await search(uid, 'sample')
  await search(uid, 'sample ext')

  expect(getItemIds(uid)).toStrictEqual(['sample.extension'])
  expect(mockRpc.invocations).toStrictEqual([['Extensions.checkForExtensionChanges'], ['Extensions.checkForExtensionChanges']])
})

test('search is compatible with extension management workers without change detection', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({})
  const uid = setupView(Remote, [sampleExtension])

  await search(uid, 'sample')

  expect(getItemIds(uid)).toStrictEqual(['sample.extension'])
  expect(mockRpc.invocations).toStrictEqual([['Extensions.checkForExtensionChanges']])
})

test('search does not check for extension changes on web', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({})
  const uid = setupView(Web, [sampleExtension])

  await search(uid, 'sample')

  expect(getItemIds(uid)).toStrictEqual(['sample.extension'])
  expect(mockRpc.invocations).toStrictEqual([])
})

test('concurrent searches share one refresh', async () => {
  const { promise: changed, resolve: resolveChanged } = Promise.withResolvers<boolean>()
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges'(): Promise<boolean> {
      return changed
    },
    'Extensions.getAllExtensions'(): readonly unknown[] {
      return [sampleExtension, installedExtension]
    },
  })
  const uid = setupView(Remote, [sampleExtension])

  const first = search(uid, 'cl')
  const second = search(uid, 'claude')
  resolveChanged(true)
  await Promise.all([first, second])

  expect(ExtensionSearchViewStates.get(uid).newState.searchValue).toBe('claude')
  expect(getItemIds(uid)).toStrictEqual(['claude.extension'])
  expect(mockRpc.invocations).toStrictEqual([['Extensions.checkForExtensionChanges'], ['Extensions.getAllExtensions', '', Remote]])
})

test('search shows an error when refreshing changed extensions fails', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges'(): boolean {
      return true
    },
    'Extensions.getAllExtensions'(): never {
      throw new Error('discovery failed')
    },
  })
  const uid = setupView(Remote, [sampleExtension])

  await search(uid, 'sample')

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.message).toContain('discovery failed')
  expect(newState.message).not.toBe(ViewletExtensionsStrings.noExtensionsFound())
  expect(mockRpc.invocations).toStrictEqual([['Extensions.checkForExtensionChanges'], ['Extensions.getAllExtensions', '', Remote]])
})
