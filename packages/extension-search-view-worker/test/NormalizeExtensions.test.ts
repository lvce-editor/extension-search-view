import { test, expect } from '@jest/globals'
import { normalizeExtensions } from '../src/parts/NormalizeExtensions/NormalizeExtensions.ts'

test('normalizeExtension should normalize multiple extensions', () => {
  const extension1 = { description: 'Desc 1', id: '1', name: 'Extension 1', publisher: 'Publisher 1', size: 1000, updatedDate: 1000 }
  const extension2 = { description: 'Desc 2', id: '2', name: 'Extension 2', publisher: 'Publisher 2', size: 2000, updatedDate: 2000 }

  const result = normalizeExtensions([extension1, extension2], 1, '/assets')

  expect(result).toHaveLength(2)
  expect(result[0]).toStrictEqual({
    builtin: false,
    categories: [],
    description: 'Desc 1',
    disabled: false,
    downloadCount: 'n/a',
    icon: '/assets/icons/extensionDefaultIcon.png',
    id: '1',
    linked: false,
    mcpServer: false,
    name: 'Extension 1',
    publisher: '1',
    rating: 'n/a',
    size: 1000,
    status: '',
    updatedDate: 1000,
    uri: '',
  })
  expect(result[1]).toStrictEqual({
    builtin: false,
    categories: [],
    description: 'Desc 2',
    disabled: false,
    downloadCount: 'n/a',
    icon: '/assets/icons/extensionDefaultIcon.png',
    id: '2',
    linked: false,
    mcpServer: false,
    name: 'Extension 2',
    publisher: '2',
    rating: 'n/a',
    size: 2000,
    status: '',
    updatedDate: 2000,
    uri: '',
  })
})

test('normalizeExtension should handle empty array', () => {
  const result = normalizeExtensions([], 1, '/assets')
  expect(result).toStrictEqual([])
})

test('normalizeExtension should handle invalid extension values', () => {
  const result = normalizeExtensions([null, 1, 'invalid'], 1, '/assets')
  const expected = {
    builtin: false,
    categories: [],
    description: 'n/a',
    disabled: false,
    downloadCount: 'n/a',
    icon: '/assets/icons/extensionDefaultIcon.png',
    id: 'n/a',
    linked: false,
    mcpServer: false,
    name: 'n/a',
    publisher: 'n/a',
    rating: 'n/a',
    size: 0,
    status: '',
    updatedDate: 0,
    uri: '',
  }

  expect(result).toStrictEqual([expected, expected, expected])
})
