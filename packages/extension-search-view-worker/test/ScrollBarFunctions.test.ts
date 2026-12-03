import { test, expect } from '@jest/globals'
import { getScrollBarY } from '../src/parts/ScrollBarFunctions/ScrollBarFunctions.ts'

test.each([
  { delta: 50, expected: 225, finalDelta: 100, scrollBarSize: 50, size: 500 },
  { delta: 0, expected: 0, finalDelta: 100, scrollBarSize: 50, size: 500 },
  { delta: 100, expected: 450, finalDelta: 100, scrollBarSize: 50, size: 500 },
  { delta: 0, expected: 0, finalDelta: 0, scrollBarSize: 0, size: 380 },
] as const)('calculates the scrollbar offset at $delta of $finalDelta', ({ delta, expected, finalDelta, scrollBarSize, size }) => {
  expect(getScrollBarY(delta, finalDelta, size, scrollBarSize)).toBe(expected)
})
