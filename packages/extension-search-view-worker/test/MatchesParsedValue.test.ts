import { expect, test } from '@jest/globals'
import type { ExtensionListItem } from '../src/parts/ExtensionListItem/ExtensionListItem.js'
import type { ParsedExtensionSearchValue } from '../src/parts/ParsedExtensionSearchValue/ParsedExtensionSearchValue.js'
import { matchesParsedValue } from '../src/parts/MatchesParsedValue/MatchesParsedValue.js'

const createExtension = (name: string, id: string): ExtensionListItem => ({
  builtin: false,
  categories: [],
  description: 'test-description',
  disabled: false,
  downloadCount: 'n/a',
  icon: 'test-icon',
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

const createParsedValue = (query: string): ParsedExtensionSearchValue => ({
  builtin: false,
  disabled: false,
  enabled: true,
  id: '',
  installed: false,
  isLocal: false,
  outdated: false,
  query,
  sort: 'name',
})

test('matches linked extensions for @linked', () => {
  const extension = { ...createExtension('Linked Extension', 'test-linked'), linked: true }
  const parsedValue = { ...createParsedValue(''), linked: true }

  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('does not match regular extensions for @linked', () => {
  const extension = createExtension('Regular Extension', 'test-regular')
  const parsedValue = { ...createParsedValue(''), linked: true }

  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('matches mcp server extensions for @mcpservers', () => {
  const extension = { ...createExtension('Git MCP Server', 'test-git-mcp'), mcpServer: true }
  const parsedValue = { ...createParsedValue(''), mcpServers: true }

  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('does not match regular extensions for @mcpservers', () => {
  const extension = createExtension('Claude Code', 'builtin.claude-code')
  const parsedValue = { ...createParsedValue('claude '), mcpServers: true }

  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('matches mcp server extensions for @mcpservers with query', () => {
  const extension = { ...createExtension('Git MCP Server', 'test-git-mcp'), mcpServer: true }

  expect(matchesParsedValue(extension, { ...createParsedValue(' git'), mcpServers: true })).toBe(true)
  expect(matchesParsedValue(extension, { ...createParsedValue(' claude'), mcpServers: true })).toBe(false)
})

test('ignores whitespace around the query', () => {
  const extension = createExtension('abc', 'test-abc')

  expect(matchesParsedValue(extension, createParsedValue(' abc '))).toBe(true)
})

test.each([
  { description: 'matches extension by name', expected: true, id: 'test-extension', name: 'Test Extension', query: 'test' },
  { description: 'matches extension by id', expected: true, id: 'test-extension', name: 'Test Extension', query: 'extension' },
  {
    description: 'does not match when query is not found in name or id',
    expected: false,
    id: 'test-extension',
    name: 'Test Extension',
    query: 'xyz',
  },
  { description: 'case insensitive matching', expected: false, id: 'test-extension', name: 'Test Extension', query: 'TEST' },
  {
    description: 'matches partial name in middle of name',
    expected: true,
    id: 'my-awesome-extension',
    name: 'My Awesome Extension',
    query: 'awesome',
  },
  {
    description: 'matches partial id in middle of id when extension has no name',
    expected: true,
    id: 'my-awesome-extension',
    name: '',
    query: 'awesome',
  },
  { description: 'matches query at start of name', expected: true, id: 'test-extension', name: 'Test Extension', query: 'test' },
  { description: 'matches query at end of name', expected: true, id: 'test-extension', name: 'Test Extension', query: 'extension' },
  { description: 'matches query at start of id', expected: true, id: 'test-extension', name: 'Test Extension', query: 'test' },
  { description: 'matches query at end of id', expected: true, id: 'test-extension', name: 'Test Extension', query: 'extension' },
  { description: 'matches empty query string', expected: true, id: 'test-extension', name: 'Test Extension', query: '' },
  { description: 'matches extension with special characters in name', expected: true, id: 'test-extension', name: 'Test & Extension', query: '&' },
  {
    description: 'matches extension with special characters in id when extension has no name',
    expected: true,
    id: 'test-extension-v2',
    name: '',
    query: 'v2',
  },
  {
    description: 'matches multiple words in extension name',
    expected: true,
    id: 'vscode-extension',
    name: 'Visual Studio Code Extension',
    query: 'studio',
  },
  { description: 'matches full name', expected: true, id: 'test-extension', name: 'Test Extension', query: 'test extension' },
  { description: 'matches full id when extension has no name', expected: true, id: 'test-extension', name: '', query: 'test-extension' },
  { description: 'does not match when query is longer than name', expected: false, id: 'test', name: 'Test', query: 'test-extension' },
  { description: 'does not match when query is longer than id', expected: false, id: 'test', name: 'Test Extension', query: 'test-extension' },
  { description: 'matches with numbers in name', expected: true, id: 'extension-2024', name: 'Extension 2024', query: '2024' },
  { description: 'matches with numbers in id when extension has no name', expected: true, id: 'extension-2024', name: '', query: '2024' },
  {
    description: 'case insensitive matching with lowercase query and uppercase name',
    expected: true,
    id: 'test-extension',
    name: 'TEST EXTENSION',
    query: 'test',
  },
  {
    description: 'case insensitive matching with uppercase query and lowercase name',
    expected: true,
    id: 'test-extension',
    name: 'test extension',
    query: 'test',
  },
  { description: 'case insensitive matching with mixed case', expected: true, id: 'Test-Extension', name: 'Test Extension', query: 'test' },
] as const)('$description', ({ expected, id, name, query }) => {
  const extension = createExtension(name, id)
  expect(matchesParsedValue(extension, createParsedValue(query))).toBe(expected)
})

test('exact id match when parsedValue.id is set', () => {
  const extension = createExtension('Test Extension', 'test-extension-id')
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    disabled: false,
    enabled: true,
    id: 'test-extension-id',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'ignored',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('exact id match fails when ids do not match', () => {
  const extension = createExtension('Test Extension', 'test-extension-id')
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    disabled: false,
    enabled: true,
    id: 'different-id',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'ignored',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('disabled filter matches disabled extension', () => {
  const extension = {
    ...createExtension('Test Extension', 'test-extension'),
    disabled: true,
  }
  const parsedValue = {
    ...createParsedValue(''),
    disabled: true,
    enabled: false,
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('disabled filter excludes enabled extension', () => {
  const extension = {
    ...createExtension('Test Extension', 'test-extension'),
    disabled: false,
  }
  const parsedValue = {
    ...createParsedValue(''),
    disabled: true,
    enabled: false,
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('enabled filter matches enabled extension', () => {
  const extension = {
    ...createExtension('Test Extension', 'test-extension'),
    disabled: false,
  }
  const parsedValue = createParsedValue('')
  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('enabled filter excludes disabled extension', () => {
  const extension = {
    ...createExtension('Test Extension', 'test-extension'),
    disabled: true,
  }
  const parsedValue = createParsedValue('')
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('resolved manifest status preserves disabled state', () => {
  const extension = {
    ...createExtension('Test Extension', 'test-extension'),
    disabled: true,
    status: 'resolved',
  }
  const parsedValue = {
    ...createParsedValue(''),
    disabled: true,
    enabled: false,
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('enabled status overrides stale disabled manifest flag', () => {
  const extension = {
    ...createExtension('Test Extension', 'test-extension'),
    disabled: true,
    status: 'enabled',
  }
  const parsedValue = createParsedValue('')
  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('disabled status overrides enabled manifest flag', () => {
  const extension = {
    ...createExtension('Test Extension', 'test-extension'),
    disabled: false,
    status: 'disabled',
  }
  const parsedValue = {
    ...createParsedValue(''),
    disabled: true,
    enabled: false,
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('when parsedValue.id is set, exact match takes precedence over query', () => {
  const extension = createExtension('Different Name', 'target-id')
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    disabled: false,
    enabled: true,
    id: 'target-id',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'different',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('when parsedValue.id is set but does not match, returns false even if query matches', () => {
  const extension = createExtension('Test Extension', 'test-extension')
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    disabled: false,
    enabled: true,
    id: 'different-id',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'test',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test.each([
  { name: 'category - match when category matches', value: 'Themes', value2: 'Themes' },
  { name: 'category - match is case insensitive', value: 'Themes', value2: 'themes' },
  { name: 'category - match with uppercase category in extension', value: 'THEMES', value2: 'themes' },
] as const)('$name', ({ value, value2 }) => {
  const extension: ExtensionListItem = {
    ...createExtension('Test Extension', 'test-extension'),
    categories: [value],
  }
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: value2,
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'test',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('category - does not match when category is not in categories array', () => {
  const extension: ExtensionListItem = {
    ...createExtension('Test Extension', 'test-extension'),
    categories: ['Themes'],
  }
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: 'Programming Languages',
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'xyz-no-match',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('category - does not match when categories array is empty', () => {
  const extension: ExtensionListItem = {
    ...createExtension('Test Extension', 'test-extension'),
    categories: [],
  }
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: 'Themes',
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'xyz-no-match',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('category - matches when category is in multiple categories', () => {
  const extension: ExtensionListItem = {
    ...createExtension('Test Extension', 'test-extension'),
    categories: ['Themes', 'Other'],
  }
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: 'Themes',
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'test',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(true)
})

test('returns false when extension has no name and no id', () => {
  const extension: ExtensionListItem = {
    builtin: false,
    categories: [],
    description: 'test-description',
    disabled: false,
    downloadCount: 'n/a',
    icon: 'test-icon',
    id: '',
    linked: false,
    name: '',
    publisher: 'test-publisher',
    rating: 'n/a',
    size: 1000,
    status: '',
    updatedDate: 1_000_000,
    uri: 'test-uri',
  }
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'test',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('returns false when extension has no name, no id, and no matching category', () => {
  const extension: ExtensionListItem = {
    builtin: false,
    categories: ['Other'],
    description: 'test-description',
    disabled: false,
    downloadCount: 'n/a',
    icon: 'test-icon',
    id: '',
    linked: false,
    name: '',
    publisher: 'test-publisher',
    rating: 'n/a',
    size: 1000,
    status: '',
    updatedDate: 1_000_000,
    uri: 'test-uri',
  }
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: 'Themes',
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'test',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('category - throws when extension is null', () => {
  const extension = null as unknown as ExtensionListItem
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: 'Themes',
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: '',
    sort: 'name',
  }
  expect(() => matchesParsedValue(extension, parsedValue)).toThrow(TypeError)
})

test('category - throws when extension is undefined', () => {
  const extension = undefined as unknown as ExtensionListItem
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: 'Themes',
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: '',
    sort: 'name',
  }
  expect(() => matchesParsedValue(extension, parsedValue)).toThrow(TypeError)
})

test('category - returns false when extension is not an object', () => {
  const extension = 'not-an-object' as unknown as ExtensionListItem
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: 'Themes',
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'test',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('category - returns false when extension does not have categories property', () => {
  const extension = {
    description: 'test-description',
    icon: 'test-icon',
    id: 'xyz-no-match-id',
    name: 'xyz-no-match-name',
    publisher: 'test-publisher',
    uri: 'test-uri',
  } as unknown as ExtensionListItem
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: 'Themes',
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'xyz-no-match-query',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

test('category - returns false when categories is not an array', () => {
  const extension = {
    builtin: false,
    categories: 'not-an-array',
    description: 'test-description',
    disabled: false,
    downloadCount: 'n/a',
    icon: 'test-icon',
    id: 'xyz-no-match-id',
    linked: false,
    name: 'xyz-no-match-name',
    publisher: 'test-publisher',
    rating: 'n/a',
    status: '',
    uri: 'test-uri',
  } as unknown as ExtensionListItem
  const parsedValue: ParsedExtensionSearchValue = {
    builtin: false,
    category: 'Themes',
    disabled: false,
    enabled: true,
    id: '',
    installed: false,
    isLocal: false,
    outdated: false,
    query: 'xyz-no-match-query',
    sort: 'name',
  }
  expect(matchesParsedValue(extension, parsedValue)).toBe(false)
})

const createCategorizedExtension = (name: string, id: string, categories: readonly string[]): ExtensionListItem => ({
  ...createExtension(name, id),
  categories,
})

test('does not match extension in a different category when category is set and query is empty', () => {
  const extension = createCategorizedExtension('Some Theme', 'test-theme', ['Themes'])
  expect(matchesParsedValue(extension, { ...createParsedValue(''), builtin: true, category: 'ai', isLocal: true })).toBe(false)
})

test('matches extension in the category when category is set and query is empty', () => {
  const extension = createCategorizedExtension('Claude Code', 'anthropic.claude-code', ['AI'])
  expect(matchesParsedValue(extension, { ...createParsedValue(''), category: 'ai' })).toBe(true)
})

test('excludes category match whose name does not match the free text query', () => {
  const extension = createCategorizedExtension('Codex', 'openai.codex', ['AI'])
  expect(matchesParsedValue(extension, { ...createParsedValue('claude'), category: 'ai' })).toBe(false)
})

test('matches when both category and free text query match', () => {
  const extension = createCategorizedExtension('Claude Code', 'anthropic.claude-code', ['AI'])
  expect(matchesParsedValue(extension, { ...createParsedValue('claude'), category: 'ai' })).toBe(true)
})

test('category comparison is case insensitive on the parsed value', () => {
  const extension = createCategorizedExtension('Claude Code', 'anthropic.claude-code', ['AI'])
  expect(matchesParsedValue(extension, { ...createParsedValue(''), category: 'AI' })).toBe(true)
})

test('does not match non builtin extensions for @builtin', () => {
  const extension = { ...createCategorizedExtension('Claude Code', 'anthropic.claude-code', ['AI']), builtin: false }
  expect(matchesParsedValue(extension, { ...createParsedValue(''), builtin: true })).toBe(false)
})

test('matches builtin extensions for @builtin with category', () => {
  const extension = { ...createCategorizedExtension('Claude Code', 'anthropic.claude-code', ['AI']), builtin: true }
  expect(matchesParsedValue(extension, { ...createParsedValue(''), builtin: true, category: 'ai' })).toBe(true)
})

test('ignores whitespace left over from removed parameters when matching the query', () => {
  const extension = createExtension('Codex', 'openai.codex')
  expect(matchesParsedValue(extension, { ...createParsedValue(' '), builtin: false })).toBe(true)
})
