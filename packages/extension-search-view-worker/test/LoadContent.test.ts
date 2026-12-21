import { afterEach, beforeEach, expect, test } from '@jest/globals'
import { ExtensionManagementWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { State } from '../src/parts/State/State.ts'
import { clearSearchResultsWithContext } from '../src/parts/ClearSearchResults/ClearSearchResults.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as ExtensionLoading from '../src/parts/ExtensionLoading/ExtensionLoading.ts'
import * as ExtensionSearchViewStates from '../src/parts/ExtensionSearchViewStates/ExtensionSearchViewStates.ts'
import { handleInputWithContext } from '../src/parts/HandleInput/HandleInput.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'
import { loadContent, loadContentWithContext } from '../src/parts/LoadContent/LoadContent.ts'
import { Electron, Remote, Web } from '../src/parts/PlatformType/PlatformType.ts'

beforeEach(() => {
  ExtensionSearchViewStates.clear()
})

const mockExtensions = [
  {
    description: 'test-description',
    id: 'test-extension',
    name: 'Test Extension',
    publisher: 'test-publisher',
  },
]

const originalNavigatorDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'navigator')

const setNavigator = (userAgent: string): void => {
  Object.defineProperty(globalThis, 'navigator', {
    configurable: true,
    value: {
      userAgent,
    },
  })
}

afterEach(() => {
  if (originalNavigatorDescriptor) {
    Object.defineProperty(globalThis, 'navigator', originalNavigatorDescriptor)
    return
  }
  delete (globalThis as Partial<typeof globalThis>).navigator
})

test('loadContent with default state and null savedState', async () => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    assetDir: '/assets',
    platform: Remote,
    width: 500,
  }
  const result = await loadContent(state, null)
  expect(result.searchValue).toBe('')
  expect(result.deltaY).toBe(0)
  expect(result.inputSource).toBe(InputSource.Script)
  expect(result.allExtensions).toHaveLength(1)
})

test('loadContent with savedState containing searchValue and deltaY', async () => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    assetDir: '/assets',
    platform: Remote,
    width: 500,
  }
  const savedState = {
    deltaY: 100,
    searchValue: 'test search',
  }
  const result = await loadContent(state, savedState)
  expect(result.searchValue).toBe('test search')
  expect(result.deltaY).toBe(0)
  expect(result.inputSource).toBe(InputSource.Script)
})

test('loadContent with Web platform', async () => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    assetDir: '/assets',
    platform: Web,
    width: 500,
  }
  const result = await loadContent(state, null)
  expect(result.platform).toBe(Web)
  expect(result.allExtensions).toHaveLength(1)
})

test('loadContent with Electron platform', async () => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    assetDir: '/assets',
    platform: Electron,
    width: 500,
  }
  const result = await loadContent(state, null)
  expect(result.platform).toBe(Electron)
  expect(result.allExtensions).toHaveLength(1)
})

test.each([
  { expected: 1, name: 'loadContent with small width', value: 100 },
  { expected: 2, name: 'loadContent with normal width', value: 500 },
  { expected: 3, name: 'loadContent with large width', value: 1000 },
] as const)('$name', async ({ expected, value }) => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    assetDir: '/assets',
    platform: Remote,
    width: value,
  }
  const result = await loadContent(state, null)
  expect(result.size).toBe(expected)
})

test('loadContent with empty extensions array', async () => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return []
    },
  })
  const state: State = {
    ...createDefaultState(),
    assetDir: '/assets',
    platform: Remote,
    width: 500,
  }
  const result = await loadContent(state, null)
  expect(result.allExtensions).toHaveLength(0)
})

test('loadContent preserves state properties', async () => {
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    assetDir: '/custom-assets',
    height: 200,
    itemHeight: 30,
    platform: Remote,
    width: 500,
  }
  const result = await loadContent(state, null)
  expect(result.assetDir).toBe('/custom-assets')
  expect(result.height).toBe(200)
  expect(result.itemHeight).toBe(30)
  expect(result.platform).toBe(Remote)
})

test('loadContent does not compound Firefox sensitivity with application scroll speed', async () => {
  setNavigator('Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0')
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })

  const result = await loadContent(
    {
      ...createDefaultState(),
      platform: Remote,
      width: 500,
    },
    null,
  )

  expect(result.scrollSensitivity).toBe(1)
})

test('loadContentWithContext does not compound Firefox sensitivity with application scroll speed', async () => {
  setNavigator('Mozilla/5.0 (X11; Linux x86_64; rv:140.0) Gecko/20100101 Firefox/140.0')
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    initial: true,
    platform: Remote,
    uid: 42,
    width: 500,
  }
  const { uid } = state
  ExtensionLoading.create(uid)
  ExtensionSearchViewStates.set(uid, state, state)
  const loadCommand = ExtensionSearchViewStates.wrapAsyncCommand(loadContentWithContext)

  await loadCommand(uid, null)

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.scrollSensitivity).toBe(1)
  expect(newState.allExtensions).toHaveLength(1)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.getAllExtensions', '', Remote]])
})

test('loadContent uses normal scroll sensitivity in Chrome', async () => {
  setNavigator('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/138.0.0.0 Safari/537.36')
  ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })

  const result = await loadContent(
    {
      ...createDefaultState(),
      platform: Remote,
      width: 500,
    },
    null,
  )

  expect(result.scrollSensitivity).toBe(1)
})

test('loadContent preserves input made while extensions are loading', async () => {
  const { promise: extensionsRequested, resolve: notifyExtensionsRequested } = Promise.withResolvers<void>()
  const { promise: extensions, resolve: resolveExtensions } = Promise.withResolvers<typeof mockExtensions>()
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges'(): boolean {
      return false
    },
    'Extensions.getAllExtensions'(): Promise<typeof mockExtensions> {
      notifyExtensionsRequested()
      return extensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    initial: true,
    platform: Remote,
    uid: 1,
    width: 500,
  }
  const { uid } = state
  ExtensionLoading.create(uid)
  ExtensionSearchViewStates.set(uid, state, state)
  const loadCommand = ExtensionSearchViewStates.wrapAsyncCommand(loadContentWithContext)
  const inputCommand = ExtensionSearchViewStates.wrapAsyncCommand(handleInputWithContext)

  const pendingLoad = loadCommand(uid, null)
  await extensionsRequested
  const pendingInput = inputCommand(uid, '@', InputSource.User, 1)
  resolveExtensions(mockExtensions)
  await Promise.all([pendingLoad, pendingInput])

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.searchValue).toBe('@')
  expect(newState.suggestOpen).toBe(true)
  expect(newState.allExtensions).toHaveLength(1)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.getAllExtensions', '', Remote], ['Extensions.checkForExtensionChanges']])
})

test('loadContent preserves input made before loading starts', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges'(): boolean {
      return false
    },
    'Extensions.getAllExtensions'(): typeof mockExtensions {
      return mockExtensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    initial: true,
    platform: Remote,
    uid: 3,
    width: 500,
  }
  const { uid } = state
  ExtensionLoading.create(uid)
  ExtensionSearchViewStates.set(uid, state, state)
  const loadCommand = ExtensionSearchViewStates.wrapAsyncCommand(loadContentWithContext)
  const inputCommand = ExtensionSearchViewStates.wrapAsyncCommand(handleInputWithContext)

  const pendingInput = inputCommand(uid, '@', InputSource.User, 1)
  const pendingLoad = loadCommand(uid, { searchValue: 'saved search' })
  await Promise.all([pendingInput, pendingLoad])

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.searchValue).toBe('@')
  expect(newState.suggestOpen).toBe(true)
  expect(newState.allExtensions).toHaveLength(1)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.getAllExtensions', '', Remote], ['Extensions.checkForExtensionChanges']])
})

test('loadContent does not restore saved search after clear while extensions are loading', async () => {
  const { promise: extensionsRequested, resolve: notifyExtensionsRequested } = Promise.withResolvers<void>()
  const { promise: extensions, resolve: resolveExtensions } = Promise.withResolvers<typeof mockExtensions>()
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges'(): boolean {
      return false
    },
    'Extensions.getAllExtensions'(): Promise<typeof mockExtensions> {
      notifyExtensionsRequested()
      return extensions
    },
  })
  const state: State = {
    ...createDefaultState(),
    initial: true,
    platform: Remote,
    uid: 2,
    width: 500,
  }
  const { uid } = state
  ExtensionLoading.create(uid)
  ExtensionSearchViewStates.set(uid, state, state)
  const loadCommand = ExtensionSearchViewStates.wrapAsyncCommand(loadContentWithContext)
  const clearCommand = ExtensionSearchViewStates.wrapAsyncCommand(clearSearchResultsWithContext)

  const pendingLoad = loadCommand(uid, { searchValue: 'saved search' })
  await extensionsRequested
  const pendingClear = clearCommand(uid)
  resolveExtensions(mockExtensions)
  await Promise.all([pendingLoad, pendingClear])

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.searchValue).toBe('')
  expect(newState.allExtensions).toHaveLength(1)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.getAllExtensions', '', Remote], ['Extensions.checkForExtensionChanges']])
})

test('loadContent enables auto fading scrollbar from preference', async () => {
  using extensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  using rendererRpc = RendererWorker.registerMockRpc({
    'Preferences.get'() {
      return true
    },
  })
  const state: State = {
    ...createDefaultState(),
    platform: Remote,
    width: 500,
  }
  const result = await loadContent(state, null)
  expect(result.autoFadeScrollBar).toBe(true)
  expect(rendererRpc.invocations).toStrictEqual([['Preferences.get', 'extensions.autoFadeScrollBar']])
  expect(extensionManagementRpc.invocations).toHaveLength(1)
})

test('loadContent keeps scrollbar visible when auto fade preference is not set', async () => {
  using extensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  using rendererRpc = RendererWorker.registerMockRpc({
    'Preferences.get'() {
      return undefined
    },
  })
  const state: State = {
    ...createDefaultState(),
    platform: Remote,
    width: 500,
  }
  const result = await loadContent(state, null)
  expect(result.autoFadeScrollBar).toBe(false)
  expect(rendererRpc.invocations).toStrictEqual([['Preferences.get', 'extensions.autoFadeScrollBar']])
  expect(extensionManagementRpc.invocations).toHaveLength(1)
})

test('loadContentWithContext enables auto fading scrollbar from preference', async () => {
  using extensionManagementRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.getAllExtensions'() {
      return mockExtensions
    },
  })
  using rendererRpc = RendererWorker.registerMockRpc({
    'Preferences.get'() {
      return true
    },
  })
  const state: State = {
    ...createDefaultState(),
    initial: true,
    platform: Remote,
    uid: 43,
    width: 500,
  }
  const { uid } = state
  ExtensionLoading.create(uid)
  ExtensionSearchViewStates.set(uid, state, state)
  const loadCommand = ExtensionSearchViewStates.wrapAsyncCommand(loadContentWithContext)

  await loadCommand(uid, null)

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.autoFadeScrollBar).toBe(true)
  expect(rendererRpc.invocations).toStrictEqual([['Preferences.get', 'extensions.autoFadeScrollBar']])
  expect(extensionManagementRpc.invocations).toHaveLength(1)
})
