import type { ExtensionListItem } from '../ExtensionListItem/ExtensionListItem.ts'
import type { ParsedExtensionSearchValue } from '../ParsedExtensionSearchValue/ParsedExtensionSearchValue.ts'
import { isExtensionDisabled } from '../IsExtensionDisabled/IsExtensionDisabled.ts'

const matchesName = (extension: ExtensionListItem, query: string): boolean => {
  const extensionNameLower = extension.name.toLowerCase()
  return extensionNameLower.includes(query)
}

const matchesId = (extension: ExtensionListItem, query: string): boolean => {
  const extensionIdLower = extension.id.toLowerCase()
  return extensionIdLower.includes(query)
}

const matchesCategory = (extension: ExtensionListItem, category: string): boolean => {
  return (
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- extensions arrive from the extension management worker over RPC and are not validated
    extension &&
    typeof extension === 'object' &&
    'categories' in extension &&
    Array.isArray(extension.categories) &&
    extension.categories.some((item) => {
      return item.toLowerCase() === category.toLowerCase()
    })
  )
}

export const matchesParsedValue = (extension: ExtensionListItem, parsedValue: ParsedExtensionSearchValue): boolean => {
  const extensionIsDisabled = isExtensionDisabled(extension.disabled, extension.status)
  if (extensionIsDisabled ? parsedValue.enabled : parsedValue.disabled) {
    return false
  }
  if (parsedValue.linked && !extension.linked) {
    return false
  }
  if (parsedValue.builtin && !extension.builtin) {
    return false
  }
  if (parsedValue.mcpServers && !extension.mcpServer) {
    return false
  }
  if (parsedValue.id && extension.id) {
    return parsedValue.id === extension.id
  }
  // a category filter restricts the results, free text (if any) then narrows them further
  if (parsedValue.category && !matchesCategory(extension, parsedValue.category)) {
    return false
  }
  // whitespace left over from removed parameters such as `@builtin @category:"ai"` is not part of the search text
  const query = parsedValue.query.trim()
  if (extension.name) {
    return matchesName(extension, query)
  }
  if (extension.id) {
    return matchesId(extension, query)
  }
  return false
}
