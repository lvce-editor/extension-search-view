import { expect, test } from '@jest/globals'
import * as NormalizeExtension from '../src/parts/NormalizeExtension/NormalizeExtension.ts'

test('normalizeExtension returns correct ExtensionListItem structure', () => {
  const extension = {
    description: 'Test Description',
    icon: 'test-icon.png',
    id: 'test-id',
    name: 'Test Extension',
    publisher: 'Test Publisher',
    size: 1000,
    updatedDate: 1000,
  }

  const result = NormalizeExtension.normalizeExtension(extension, 1, '/test/assets')

  expect(result).toStrictEqual({
    builtin: false,
    categories: [],
    description: 'Test Description',
    disabled: false,
    downloadCount: 'n/a',
    icon: '/test/assets/icons/extensionDefaultIcon.png',
    id: 'test-id',
    linked: false,
    mcpServer: false,
    name: 'Test Extension',
    publisher: 'test-id',
    rating: 'n/a',
    size: 1000,
    status: '',
    updatedDate: 1000,
    uri: '',
  })
})

test('normalizeExtension handles extension with missing fields', () => {
  const extension = {
    id: 'test-id',
    name: 'Test Extension',
  }

  const result = NormalizeExtension.normalizeExtension(extension, 1, '/test/assets')

  expect(result).toStrictEqual({
    builtin: false,
    categories: [],
    description: 'n/a',
    disabled: false,
    downloadCount: 'n/a',
    icon: '/test/assets/icons/extensionDefaultIcon.png',
    id: 'test-id',
    linked: false,
    mcpServer: false,
    name: 'Test Extension',
    publisher: 'test-id',
    rating: 'n/a',
    size: 0,
    status: '',
    updatedDate: 0,
    uri: '',
  })
})

test('normalizeExtension handles different platform values', () => {
  const extension = {
    description: 'Test Description',
    icon: 'test-icon.png',
    id: 'test-id',
    name: 'Test Extension',
    publisher: 'Test Publisher',
    size: 1000,
    updatedDate: 1000,
  }

  const result = NormalizeExtension.normalizeExtension(extension, 2, '/test/assets')

  expect(result).toStrictEqual({
    builtin: false,
    categories: [],
    description: 'Test Description',
    disabled: false,
    downloadCount: 'n/a',
    icon: '/test/assets/icons/extensionDefaultIcon.png',
    id: 'test-id',
    linked: false,
    mcpServer: false,
    name: 'Test Extension',
    publisher: 'test-id',
    rating: 'n/a',
    size: 1000,
    status: '',
    updatedDate: 1000,
    uri: '',
  })
})

test('normalizeExtension preserves builtin and disabled state', () => {
  const extension = {
    builtin: true,
    disabled: true,
    id: 'builtin.test',
    status: 'uninstalling',
  }

  const result = NormalizeExtension.normalizeExtension(extension, 1, '/test/assets')

  expect(result.builtin).toBe(true)
  expect(result.disabled).toBe(true)
  expect(result.status).toBe('uninstalling')
})

test('normalizeExtension recognizes the voice extension isBuiltin flag', () => {
  const extension = {
    downloadCount: 12_345,
    id: 'builtin.gpt-voice',
    isBuiltin: true,
    rating: 4.75,
  }

  const result = NormalizeExtension.normalizeExtension(extension, 1, '/test/assets')

  expect(result.builtin).toBe(true)
})

test('normalizeExtension preserves linked state', () => {
  const result = NormalizeExtension.normalizeExtension({ id: 'test.linked', linked: true }, 1, '/test/assets')

  expect(result.linked).toBe(true)
})

test('normalizeExtension recognizes linked extensions from older symlink metadata', () => {
  const result = NormalizeExtension.normalizeExtension({ id: 'test.linked', symlink: '/test/extension' }, 1, '/test/assets')

  expect(result.linked).toBe(true)
})

test('normalizeExtension includes marketplace statistics', () => {
  const extension = {
    downloadCount: 12_345,
    id: 'test.marketplace-extension',
    rating: 4.25,
  }

  const result = NormalizeExtension.normalizeExtension(extension, 1, '/test/assets')

  expect(result.downloadCount).toBe('12,345')
  expect(result.rating).toBe('4.3')
})

test('normalizeExtension recognizes extensions contributing mcp servers', () => {
  const result = NormalizeExtension.normalizeExtension({ id: 'test.mcp', mcpServers: [{ id: 'test-server' }] }, 1, '/test/assets')

  expect(result.mcpServer).toBe(true)
})
