import { beforeEach, expect, test } from '@jest/globals'
import type { State } from '../src/parts/State/State.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as ExtensionSearchViewStates from '../src/parts/ExtensionSearchViewStates/ExtensionSearchViewStates.ts'
import { getComponentDom } from '../src/parts/GetComponentDom/GetComponentDom.ts'
import { getComponentState } from '../src/parts/GetComponentState/GetComponentState.ts'
import { setComponentState } from '../src/parts/SetComponentState/SetComponentState.ts'

beforeEach(() => {
  ExtensionSearchViewStates.clear()
})

test('gets and sets the live component state', async () => {
  const uid = 101
  const oldState = { ...createDefaultState(), searchValue: 'Before', uid }
  const newState = { ...oldState, searchValue: 'After' }
  ExtensionSearchViewStates.set(uid, oldState, oldState)

  expect(getComponentState(uid)).toBe(oldState)
  await setComponentState(uid, newState)

  expect(ExtensionSearchViewStates.get(uid)).toStrictEqual({ newState, oldState, scheduledState: newState })
})

test('rejects an invalid live component state', async () => {
  const uid = 102
  const state = { ...createDefaultState(), uid }
  ExtensionSearchViewStates.set(uid, state, state)

  await expect(setComponentState(uid, { ...state, uid: 103 })).rejects.toThrow('Extension Search state uid must remain 102')
  await expect(setComponentState(uid, [] as unknown as State)).rejects.toThrow('Extension Search state must be an object')
})

test('inspects the current virtual DOM without advancing rendered state', () => {
  const uid = 104
  const oldState = { ...createDefaultState(), uid }
  const newState = { ...oldState, initial: false }
  ExtensionSearchViewStates.set(uid, oldState, newState)
  const before = ExtensionSearchViewStates.get(uid)
  const dom = getComponentDom(uid)

  expect(Array.isArray(dom)).toBe(true)
  expect(dom.length).toBeGreaterThan(0)
  expect(dom[0]).toStrictEqual(expect.objectContaining({ childCount: expect.any(Number), type: expect.any(Number) }))
  expect(ExtensionSearchViewStates.get(uid)).toStrictEqual(before)
  expect(ExtensionSearchViewStates.get(uid).oldState).toBe(oldState)
  expect(ExtensionSearchViewStates.get(uid).newState).toBe(newState)
})
