import { expect, test } from '@jest/globals'
import type { ExtensionListItem } from '../src/parts/ExtensionListItem/ExtensionListItem.ts'
import * as ParseExtensionSearchValue from '../src/parts/ParseExtensionSearchValue/ParseExtensionSearchValue.js'
import * as SearchExtensionsLocal from '../src/parts/SearchExtensionsLocal/SearchExtensionsLocal.js'

test('searchExtensions - error - extension has no name, use id for filtering', async () => {
  const extensions = [
    {
      id: 'test-author.test-extension',
      main: 'main.js',
    },
  ] as unknown as readonly ExtensionListItem[]
  const searchValue = 'test'
  const expected = [
    {
      id: 'test-author.test-extension',
    },
  ]
  expect(await SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue(searchValue))).toMatchObject(expected)
})

test('searchExtensions - error - extension has no name and no id', async () => {
  const extensions = [
    {
      main: 'main.js',
    },
  ] as unknown as readonly ExtensionListItem[]
  const searchValue = 'test'
  expect(await SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue(searchValue))).toStrictEqual([])
})

test('searchExtensions - error - extension name is of type number', async () => {
  const extensions = [
    {
      main: 'main.js',
      name: 123,
    },
  ] as unknown as readonly ExtensionListItem[]
  const searchValue = 'test'
  await expect(SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue(searchValue))).rejects.toThrow(TypeError)
})

test('searchExtensions - error - extension id is of type number', async () => {
  const extensions = [
    {
      id: 123,
      main: 'main.js',
    },
  ] as unknown as readonly ExtensionListItem[]
  const searchValue = 'test'
  await expect(SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue(searchValue))).rejects.toThrow(TypeError)
})

test('searchExtensions - error - extension is null', async () => {
  const extensions = [null] as unknown as readonly ExtensionListItem[]
  const searchValue = 'test'
  await expect(SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue(searchValue))).rejects.toThrow(TypeError)
})

test('searchExtensions - error - extension is of type number', async () => {
  const extensions = [123] as unknown as readonly ExtensionListItem[]
  const searchValue = 'test'
  expect(await SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue(searchValue))).toStrictEqual([])
})

test('searchExtensions - match by lowercase name', async () => {
  const extensions = [
    {
      main: 'main.js',
      name: 'Test extension',
    },
  ] as unknown as readonly ExtensionListItem[]
  const searchValue = 'test'
  const expected = [
    {
      name: 'Test extension',
    },
  ]
  expect(await SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue(searchValue))).toMatchObject(expected)
})

const createBuiltinExtension = (name: string, id: string, builtin: boolean, categories: readonly string[]): ExtensionListItem => ({
  builtin,
  categories,
  description: '',
  disabled: false,
  downloadCount: 'n/a',
  icon: '',
  id,
  linked: false,
  name,
  publisher: 'test-publisher',
  rating: 'n/a',
  size: 1000,
  status: '',
  updatedDate: 1_000_000,
  uri: 'test-uri',
})

test('getExtensions - @builtin combined with @category:"ai" returns builtin AI extensions', async () => {
  const extensions = [
    createBuiltinExtension('Claude Code', 'anthropic.claude-code', true, ['AI']),
    createBuiltinExtension('Codex', 'openai.codex', true, ['AI']),
    createBuiltinExtension('Dark Theme', 'test.dark-theme', true, ['Themes']),
    createBuiltinExtension('Claude Helper', 'test.claude-helper', false, ['AI']),
  ]
  const result = await SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue('@builtin @category:"ai"'))
  expect(result.map((extension) => extension.id)).toStrictEqual(['anthropic.claude-code', 'openai.codex'])
})

test('getExtensions - @category:"ai" with reversed @builtin returns same builtin AI extensions', async () => {
  const extensions = [
    createBuiltinExtension('Claude Code', 'anthropic.claude-code', true, ['AI']),
    createBuiltinExtension('Dark Theme', 'test.dark-theme', true, ['Themes']),
  ]
  const result = await SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue('@category:"ai" @builtin'))
  expect(result.map((extension) => extension.id)).toStrictEqual(['anthropic.claude-code'])
})
