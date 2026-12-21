import { expect, test } from '@jest/globals'
import * as ParseExtensionSearchValue from '../src/parts/ParseExtensionSearchValue/ParseExtensionSearchValue.ts'

test('parseValue - @installed', () => {
  expect(ParseExtensionSearchValue.parseValue('@installed abc')).toMatchObject({
    installed: true,
    isLocal: true,
    query: ' abc',
  })
})

test('parseValue - @enabled', () => {
  expect(ParseExtensionSearchValue.parseValue('@enabled abc')).toMatchObject({
    enabled: true,
    isLocal: true,
    query: ' abc',
  })
})

test('parseValue - @disabled', () => {
  expect(ParseExtensionSearchValue.parseValue('@disabled abc')).toMatchObject({
    disabled: true,
    isLocal: true,
    query: ' abc',
  })
})

test('parseValue - @builtin', () => {
  expect(ParseExtensionSearchValue.parseValue('@builtin')).toMatchObject({
    builtin: true,
  })
})

test('parseValue - @linked', () => {
  expect(ParseExtensionSearchValue.parseValue('@linked')).toMatchObject({
    isLocal: true,
    linked: true,
  })
})

test('parseValue - @sort', () => {
  expect(ParseExtensionSearchValue.parseValue('@sort')).toMatchObject({
    sort: 'installs',
  })
})

test('parseValue - @id', () => {
  // TODO maybe support this syntax also
  expect(ParseExtensionSearchValue.parseValue('@id abc')).toMatchObject({
    id: '@id abc',
  })
})

test('parseValue - @id - alternative version', () => {
  expect(ParseExtensionSearchValue.parseValue('@id:abc')).toMatchObject({
    id: 'abc',
  })
})

test('parseValue - @outdated', () => {
  expect(ParseExtensionSearchValue.parseValue('@outdated')).toMatchObject({
    outdated: true,
  })
})

test('parseValue - @category', () => {
  // TODO maybe support this syntax also
  expect(ParseExtensionSearchValue.parseValue('@category themes')).toMatchObject({
    category: 'themes',
  })
})

test('parseValue - @category - alternative version', () => {
  expect(ParseExtensionSearchValue.parseValue('@category:themes')).toMatchObject({
    category: 'themes',
  })
})

test('parseValue - @category - with quotes', () => {
  expect(ParseExtensionSearchValue.parseValue('@category:"themes"')).toMatchObject({
    category: 'themes',
  })
})

test('parseValue - @category - with quotes without colon', () => {
  expect(ParseExtensionSearchValue.parseValue('@category"themes"')).toMatchObject({
    category: 'themes',
  })
})

test('parseValue - @sort:size', () => {
  expect(ParseExtensionSearchValue.parseValue('@sort:size')).toMatchObject({
    sort: 'size',
  })
})

test('parseValue - @sort:installs', () => {
  expect(ParseExtensionSearchValue.parseValue('@sort:installs')).toMatchObject({
    sort: 'installs',
  })
})

test('parseValue - @sort:size with query', () => {
  expect(ParseExtensionSearchValue.parseValue('@sort:size theme')).toMatchObject({
    query: ' theme',
    sort: 'size',
  })
})

test('parseValue - @most-popular', () => {
  expect(ParseExtensionSearchValue.parseValue('@most-popular')).toMatchObject({
    query: '',
  })
})

test('parseValue - @mcpservers', () => {
  expect(ParseExtensionSearchValue.parseValue('@mcpservers')).toMatchObject({
    isLocal: false,
    mcpServers: true,
    query: '',
  })
})

test('parseValue - @mcpservers with query', () => {
  expect(ParseExtensionSearchValue.parseValue('claude @mcpservers')).toMatchObject({
    mcpServers: true,
    query: 'claude ',
  })
})

test('parseValue - without @mcpservers', () => {
  expect(ParseExtensionSearchValue.parseValue('claude')).toMatchObject({
    mcpServers: false,
  })
})

test('parseValue - @builtin combined with quoted @category', () => {
  const parsed = ParseExtensionSearchValue.parseValue('@builtin @category:"ai"')
  expect(parsed).toMatchObject({
    builtin: true,
    category: 'ai',
    isLocal: true,
  })
  expect(parsed.query.trim()).toBe('')
})

test('parseValue - quoted @category combined with @builtin in reversed order', () => {
  const parsed = ParseExtensionSearchValue.parseValue('@category:"ai" @builtin')
  expect(parsed).toMatchObject({
    builtin: true,
    category: 'ai',
    isLocal: true,
  })
  expect(parsed.query.trim()).toBe('')
})

test('parseValue - unquoted @category:ai', () => {
  const parsed = ParseExtensionSearchValue.parseValue('@category:ai')
  expect(parsed.category).toBe('ai')
  expect(parsed.query).toBe('')
})

test('parseValue - @category with quoted value containing a space', () => {
  const parsed = ParseExtensionSearchValue.parseValue('@category:"Programming Languages"')
  expect(parsed.category).toBe('programming languages')
  expect(parsed.query).toBe('')
})

test('parseValue - @category value is lowercased', () => {
  expect(ParseExtensionSearchValue.parseValue('@category:"AI"').category).toBe('ai')
})

test('parseValue - @category with space-separated value is consumed from query', () => {
  const parsed = ParseExtensionSearchValue.parseValue('@category themes')
  expect(parsed.category).toBe('themes')
  expect(parsed.query.trim()).toBe('')
})

test('parseValue - @category keeps free text query', () => {
  const parsed = ParseExtensionSearchValue.parseValue('@category:"ai" claude')
  expect(parsed.category).toBe('ai')
  expect(parsed.query.trim()).toBe('claude')
})
