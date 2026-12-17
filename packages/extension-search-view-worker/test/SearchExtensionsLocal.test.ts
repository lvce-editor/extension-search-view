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
  expect(await SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue(searchValue))).toEqual([])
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
  expect(await SearchExtensionsLocal.getExtensions(extensions, ParseExtensionSearchValue.parseValue(searchValue))).toEqual([])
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
