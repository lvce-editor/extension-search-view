import type { ParsedExtensionSearchValue } from '../ParsedExtensionSearchValue/ParsedExtensionSearchValue.ts'
import * as ExtensionFilterParameter from '../ExtensionFilterParameter/ExtensionFilterParameter.ts'

const RE_LEADING_COLON = /^:/
const RE_PARAM = /@[\w-]+(?::\w+)?/g
// @category accepts a quoted value (`@category:"data science"`), an unquoted value (`@category:ai`),
// a quoted value without a colon (`@category"ai"`) or a space separated value (`@category ai`), so that
// the whole parameter is consumed from the query.
const RE_CATEGORY = /@category(?:\s*:?(?:"[^"]*"|[\w.-]+))?/g

const deserializeCategory = (value: string): string => {
  if (value.startsWith(':"') && value.endsWith('"')) {
    return value.slice(2, -1)
  }
  if (value.startsWith('"') && value.endsWith('"')) {
    return value.slice(1, -1)
  }
  if (value.startsWith(':')) {
    return value.slice(1)
  }
  return value.trim()
}

// TODO test sorting and filtering
export const parseValue = (value: string): ParsedExtensionSearchValue => {
  let installed = false
  let enabled = false
  let disabled = false
  let builtin = false
  let linked = false
  let sort = ''
  let id = ''
  let outdated = false
  let category = ''
  let mcpServers = false
  // TODO this is not very functional code (assignment)
  const withoutCategory = value.replaceAll(RE_CATEGORY, (match) => {
    // only this match, not the whole input, so that other parameters such as @builtin are not included
    const raw = match.slice(ExtensionFilterParameter.Category.length).trim()
    category = deserializeCategory(raw).toLowerCase()
    return ''
  })
  const replaced = withoutCategory.replaceAll(RE_PARAM, (match, by, order) => {
    if (match.startsWith(ExtensionFilterParameter.Installed)) {
      installed = true
    }
    if (match.startsWith(ExtensionFilterParameter.Enabled)) {
      enabled = true
    }
    if (match.startsWith(ExtensionFilterParameter.Disabled)) {
      disabled = true
    }
    if (match.startsWith(ExtensionFilterParameter.Builtin)) {
      builtin = true
    }
    if (match.startsWith(ExtensionFilterParameter.Linked)) {
      linked = true
    }
    if (match.startsWith(ExtensionFilterParameter.Sort)) {
      // Parse sort value after @sort:
      const sortValue = match.slice(ExtensionFilterParameter.Sort.length)
      if (sortValue.startsWith(':')) {
        sort = sortValue.slice(1)
      } else if (sortValue === '') {
        // Default sort if no value specified
        sort = 'installs'
      } else {
        // Handle cases like @sort:installs or @sortsize (without colon)
        sort = sortValue.replace(RE_LEADING_COLON, '')
      }
    }
    if (match.startsWith(ExtensionFilterParameter.Id)) {
      // TODO improve parsing
      id = value.replace('@id:', '')
    }
    if (match.startsWith(ExtensionFilterParameter.Outdated)) {
      outdated = true
    }
    if (match.startsWith(ExtensionFilterParameter.McpServers)) {
      mcpServers = true
    }
    return ''
  })
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the flags are set inside the replaceAll callback, which TypeScript narrowing does not track
  const isLocal = enabled || builtin || disabled || outdated || installed || linked

  return {
    builtin,
    category,
    disabled,
    enabled,
    id,
    installed,
    isLocal,
    linked,
    mcpServers,
    outdated,
    query: replaced,
    sort,
  }
}
