import type { ExtensionListItem } from '../src/parts/ExtensionListItem/ExtensionListItem.ts'

export const createExtension = (overrides: Partial<ExtensionListItem>): ExtensionListItem => ({
  builtin: false,
  categories: [],
  description: '',
  disabled: false,
  downloadCount: '',
  icon: '',
  id: '',
  linked: false,
  name: '',
  publisher: '',
  rating: '',
  size: 0,
  status: '',
  updatedDate: 0,
  uri: '',
  ...overrides,
})
