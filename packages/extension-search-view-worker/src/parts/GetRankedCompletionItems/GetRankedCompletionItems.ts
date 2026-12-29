import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'

// Labels that start with the typed query come first, then labels whose text after a colon starts with it
// (for example `@sort:installs` for `@ins`). Fuzzy-only matches such as `@builtin` for `@in` are dropped when either group has results.
export const getRankedCompletionItems = (items: readonly CompletionItem[], query: string): readonly CompletionItem[] => {
  const lowerQuery = query.toLowerCase()
  const queryBody = lowerQuery.slice(1)
  const prefixItems: CompletionItem[] = []
  const segmentItems: CompletionItem[] = []
  for (const item of items) {
    const lowerLabel = item.label.toLowerCase()
    if (lowerLabel.startsWith(lowerQuery)) {
      prefixItems.push(item)
    } else if (lowerLabel.includes(`:${queryBody}`)) {
      segmentItems.push(item)
    }
  }
  const rankedItems = [...prefixItems, ...segmentItems]
  return rankedItems.length > 0 ? rankedItems : items
}
