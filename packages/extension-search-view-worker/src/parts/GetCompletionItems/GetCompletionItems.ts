import type { CompletionItem } from '../CompletionItem/CompletionItem.ts'
import { CategorySuggestions } from '../CategorySuggestions/CategorySuggestions.ts'
import { getCompletionRange } from '../GetCompletionRange/GetCompletionRange.ts'
import { getFuzzyHighlights } from '../GetFuzzyHighlights/GetFuzzyHighlights.ts'
import { getRankedCompletionItems } from '../GetRankedCompletionItems/GetRankedCompletionItems.ts'
import { Suggestions } from '../Suggestions/Suggestions.ts'

export const getCompletionItems = (value: string, cursorOffset: number): readonly CompletionItem[] => {
  const range = getCompletionRange(value, cursorOffset)
  if (!range) {
    return []
  }
  const isCategoryQuery = range.query.toLowerCase().startsWith('@category:')
  const suggestions = isCategoryQuery ? CategorySuggestions : Suggestions
  const items: CompletionItem[] = []
  for (const label of suggestions) {
    const highlights = getFuzzyHighlights(label, range.query)
    if (highlights) {
      items.push({ highlights, label })
    }
  }
  return isCategoryQuery ? items : getRankedCompletionItems(items, range.query)
}
