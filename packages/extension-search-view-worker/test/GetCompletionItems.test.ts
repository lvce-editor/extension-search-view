import { expect, test } from '@jest/globals'
import { getCompletionItems } from '../src/parts/GetCompletionItems/GetCompletionItems.ts'

test('returns all extension search completions for at sign', () => {
  const items = getCompletionItems('@', 1)
  expect(items).toHaveLength(15)
  expect(items[0]).toStrictEqual({ highlights: [0, 1], label: '@builtin' })
})

test('fuzzy filters extension search completions', () => {
  expect(getCompletionItems('@bti', 4)).toStrictEqual([{ highlights: [0, 2, 5, 7], label: '@builtin' }])
})

test('prefers labels starting with the query over fuzzy matches', () => {
  expect(getCompletionItems('@in', 3)).toStrictEqual([
    { highlights: [0, 3], label: '@installed' },
    { highlights: [0, 1, 6, 8], label: '@sort:installs' },
  ])
})

test('prefers prefix completions regardless of query case', () => {
  expect(getCompletionItems('@IN', 3).map((item) => item.label)).toStrictEqual(['@installed', '@sort:installs'])
})

test('prefers prefix completions when the cursor is inside the query', () => {
  expect(getCompletionItems('@in other', 3).map((item) => item.label)).toStrictEqual(['@installed', '@sort:installs'])
})

test('offers builtin for a prefix that only it starts with', () => {
  expect(getCompletionItems('@b', 2).map((item) => item.label)).toStrictEqual(['@builtin'])
})

test('returns no completions for normal text', () => {
  expect(getCompletionItems('theme', 5)).toStrictEqual([])
})

test('returns no completions for unmatched query', () => {
  expect(getCompletionItems('@xyz', 4)).toStrictEqual([])
})

test('uses cursor position for active query', () => {
  const items = getCompletionItems('@ins other', 4)
  expect(items.map((item) => item.label)).toStrictEqual(['@installed', '@sort:installs'])
})

test('returns all category completions for category prefix', () => {
  const items = getCompletionItems('@category:', 10)
  expect(items).toHaveLength(20)
  expect(items.map((item) => item.label)).toStrictEqual([
    '@category:"ai"',
    '@category:"azure"',
    '@category:"chat"',
    '@category:"data science"',
    '@category:"debuggers"',
    '@category:"education"',
    '@category:"extension packs"',
    '@category:"formatters"',
    '@category:"keymaps"',
    '@category:"language packs"',
    '@category:"linters"',
    '@category:"machine learning"',
    '@category:"notebooks"',
    '@category:"other"',
    '@category:"programming languages"',
    '@category:"scm providers"',
    '@category:"snippets"',
    '@category:"testing"',
    '@category:"themes"',
    '@category:"visualization"',
  ])
})

test('fuzzy filters category completions', () => {
  expect(getCompletionItems('@category:azr', 13)).toStrictEqual([{ highlights: [0, 10, 11, 13, 14, 15], label: '@category:"azure"' }])
})

test('fuzzy filters quoted category completions', () => {
  expect(getCompletionItems('@category:"dsc', 14)).toStrictEqual([{ highlights: [0, 12, 16, 18], label: '@category:"data science"' }])
})

test('category completion prefix is case insensitive', () => {
  expect(getCompletionItems('@CATEGORY:AZR', 13)).toStrictEqual([{ highlights: [0, 10, 11, 13, 14, 15], label: '@category:"azure"' }])
})

test('returns no category completions for unmatched category query', () => {
  expect(getCompletionItems('@category:xyz', 13)).toStrictEqual([])
})

test('uses cursor position for category query', () => {
  const items = getCompletionItems('@category:azr other', 13)
  expect(items.map((item) => item.label)).toStrictEqual(['@category:"azure"'])
})
