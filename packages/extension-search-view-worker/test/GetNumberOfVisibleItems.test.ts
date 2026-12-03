import { expect, test } from '@jest/globals'
import * as GetNumberOfVisibleItems from '../src/parts/GetNumberOfVisibleItems/GetNumberOfVisibleItems.ts'

test.each([
  { expected: 6, itemHeight: 20, listHeight: 100 },
  { expected: 5, itemHeight: 25, listHeight: 100 },
  { expected: 5, itemHeight: 30, listHeight: 100 },
  { expected: 2, itemHeight: 20, listHeight: 10 },
] as const)('adds one overscan item for a $listHeight px list with $itemHeight px rows', ({ expected, itemHeight, listHeight }) => {
  expect(GetNumberOfVisibleItems.getNumberOfVisibleItems(listHeight, itemHeight)).toBe(expected)
})
