import { expect, test } from '@jest/globals'
import type { State } from '../src/parts/State/State.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { handleScrollBarMove } from '../src/parts/HandleScrollBarMove/HandleScrollBarMove.ts'

const createActiveState = (handleOffset: number, y: number): State => ({
  ...createDefaultState(),
  deltaY: 0,
  finalDeltaY: 1000,
  handleOffset,
  headerHeight: 50,
  height: 500,
  itemHeight: 40,
  items: Array(25).fill(null),
  scrollBarActive: true,
  scrollBarHeight: 100,
  y,
})

test.each([
  { eventY: 500, expected: 1000, name: 'bottom of the scrollbar', y: 10 },
  { eventY: 400, expected: 1000, name: 'at the bottom boundary', y: 0 },
  { eventY: 60, expected: 0, name: 'top of the scrollbar', y: 10 },
  { eventY: 50, expected: 0, name: 'above the scrollbar', y: 10 },
] as const)('calculates deltaY for $name', ({ eventY, expected, y }) => {
  expect(handleScrollBarMove(createActiveState(0, y), eventY).deltaY).toBe(expected)
})

test.each([
  { eventY: 160, expected: 286, handleOffset: 0, name: 'middle of the scrollbar', y: 10 },
  { eventY: 180, expected: 286, handleOffset: 20, name: 'retaining the pointer offset', y: 10 },
  { eventY: 399, expected: 997, handleOffset: 0, name: 'just above the bottom boundary', y: 0 },
] as const)('rounds deltaY to $expected for $name', ({ eventY, expected, handleOffset, y }) => {
  expect(handleScrollBarMove(createActiveState(handleOffset, y), eventY).deltaY).toBeCloseTo(expected, 0)
})

test('should return same state when scrollBarActive is false', () => {
  const state: State = {
    ...createDefaultState(),
    deltaY: 100,
    finalDeltaY: 1000,
    headerHeight: 50,
    height: 500,
    itemHeight: 40,
    items: Array(25).fill(null),
    scrollBarActive: false,
    scrollBarHeight: 100,
    y: 10,
  }

  const result = handleScrollBarMove(state, 160)

  expect(result).toBe(state)
})
