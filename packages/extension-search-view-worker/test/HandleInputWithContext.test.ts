import { beforeEach, expect, test } from '@jest/globals'
import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { State } from '../src/parts/State/State.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as ExtensionSearchViewStates from '../src/parts/ExtensionSearchViewStates/ExtensionSearchViewStates.ts'
import * as FocusId from '../src/parts/FocusId/FocusId.ts'
import { handleBlur } from '../src/parts/HandleBlur/HandleBlur.ts'
import { handleInputWithContext } from '../src/parts/HandleInput/HandleInput.ts'
import * as InputSource from '../src/parts/InputSource/InputSource.ts'
import { Remote } from '../src/parts/PlatformType/PlatformType.ts'

beforeEach(() => {
  ExtensionSearchViewStates.clear()
})

const mockExtensions = [
  {
    builtin: false,
    categories: [],
    description: 'test-description',
    disabled: false,
    downloadCount: 'n/a',
    icon: 'test-icon',
    id: 'test-extension',
    linked: false,
    name: 'Atom Extension',
    publisher: 'test-publisher',
    rating: 'n/a',
    size: 1000,
    status: '',
    updatedDate: 1_000_000,
    uri: 'test-uri',
  },
]

const createState = (uid: number): State => ({
  ...createDefaultState(),
  allExtensions: mockExtensions,
  focus: FocusId.Input,
  platform: Remote,
  uid,
  width: 500,
})

interface PendingSearch {
  readonly finish: () => Promise<void>
  readonly started: Promise<void>
}

const createPendingSearch = (): PendingSearch & { readonly checkForExtensionChanges: () => Promise<boolean> } => {
  const { promise: started, resolve: notifyStarted } = Promise.withResolvers<void>()
  const { promise: changes, resolve: resolveChanges } = Promise.withResolvers<boolean>()
  return {
    checkForExtensionChanges(): Promise<boolean> {
      notifyStarted()
      return changes
    },
    async finish(): Promise<void> {
      resolveChanges(false)
      await Promise.resolve()
    },
    started,
  }
}

const inputCommand = ExtensionSearchViewStates.wrapAsyncCommand(handleInputWithContext)
const blurCommand = ExtensionSearchViewStates.wrapCommand(handleBlur)

test('handleInputWithContext does not restore input focus after blur during search', async () => {
  const state = createState(101)
  const { uid } = state
  ExtensionSearchViewStates.set(uid, state, state)
  const pendingSearch = createPendingSearch()
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges': pendingSearch.checkForExtensionChanges,
  })

  const pendingInput = inputCommand(uid, 'atom', InputSource.User, 4)
  await pendingSearch.started
  await blurCommand(uid)
  await pendingSearch.finish()
  await pendingInput

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.searchValue).toBe('atom')
  expect(newState.items).toHaveLength(1)
  expect(newState.focus).toBe(FocusId.None)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.checkForExtensionChanges']])
})

test('handleInputWithContext does not restore input focus after blur when search has no results', async () => {
  const state = createState(102)
  const { uid } = state
  ExtensionSearchViewStates.set(uid, state, state)
  const pendingSearch = createPendingSearch()
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges': pendingSearch.checkForExtensionChanges,
  })

  const pendingInput = inputCommand(uid, 'nonexistent', InputSource.User, 11)
  await pendingSearch.started
  await blurCommand(uid)
  await pendingSearch.finish()
  await pendingInput

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.items).toHaveLength(0)
  expect(newState.focus).toBe(FocusId.None)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.checkForExtensionChanges']])
})

test('handleInputWithContext keeps input focus when focus is unchanged during search', async () => {
  const state = createState(103)
  const { uid } = state
  ExtensionSearchViewStates.set(uid, state, state)
  const pendingSearch = createPendingSearch()
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.checkForExtensionChanges': pendingSearch.checkForExtensionChanges,
  })

  const pendingInput = inputCommand(uid, 'atom', InputSource.User, 4)
  await pendingSearch.started
  await pendingSearch.finish()
  await pendingInput

  const { newState } = ExtensionSearchViewStates.get(uid)
  expect(newState.searchValue).toBe('atom')
  expect(newState.focus).toBe(FocusId.Input)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.checkForExtensionChanges']])
})
