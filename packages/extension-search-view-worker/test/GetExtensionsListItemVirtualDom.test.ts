import { expect, test } from '@jest/globals'
import { text, VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { VisibleItem } from '../src/parts/VisibleItem/VisibleItem.ts'
import * as AriaRoleDescription from '../src/parts/AriaRoleDescription/AriaRoleDescription.ts'
import * as AriaRoles from '../src/parts/AriaRoles/AriaRoles.ts'
import * as ClassNames from '../src/parts/ClassNames/ClassNames.ts'
import * as GetExtensionsListItemVirtualDom from '../src/parts/GetExtensionsListItemVirtualDom/GetExtensionsListItemVirtualDom.ts'
import * as MergeClassNames from '../src/parts/MergeClassNames/MergeClassNames.ts'

const createMockVisibleItem = (overrides?: Partial<VisibleItem>): VisibleItem => {
  return {
    builtin: true,
    description: 'Test Description',
    downloadCount: '12,345',
    focused: false,
    icon: 'test-icon.png',
    id: 'test-extension',
    index: 0,
    name: 'Test Extension',
    posInSet: 1,
    publisher: 'Test Publisher',
    rating: '4.7',
    setSize: 10,
    top: 0,
    ...overrides,
  }
}

test('creates virtual dom with correct structure', () => {
  const item = createMockVisibleItem()
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result).toHaveLength(12)
})

test('sets main list item div with correct properties when focused', () => {
  const item = createMockVisibleItem({ focused: true, posInSet: 3, setSize: 20, top: 100 })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[0]).toStrictEqual({
    ariaPosInSet: 3,
    ariaRoleDescription: AriaRoleDescription.Extension,
    ariaSetSize: 20,
    childCount: 2,
    className: MergeClassNames.mergeClassNames(ClassNames.ExtensionListItem, ClassNames.ExtensionActive),
    id: 'ExtensionActive',
    role: AriaRoles.ListItem,
    // top: 100,
    type: VirtualDomElements.Div,
  })
})

test('sets main list item div with correct properties when not focused', () => {
  const item = createMockVisibleItem({ focused: false, posInSet: 5, setSize: 15, top: 200 })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[0]).toStrictEqual({
    ariaPosInSet: 5,
    ariaRoleDescription: AriaRoleDescription.Extension,
    ariaSetSize: 15,
    childCount: 2,
    className: ClassNames.ExtensionListItem,
    id: undefined,
    role: AriaRoles.ListItem,
    // top: 200,
    type: VirtualDomElements.Div,
  })
})

test('adds disabled class to disabled list item', () => {
  const item = createMockVisibleItem({ disabled: true })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[0].className).toBe(MergeClassNames.mergeClassNames(ClassNames.ExtensionListItem, ClassNames.ExtensionListItemDisabled))
})

test('adds active and disabled classes to focused disabled list item', () => {
  const item = createMockVisibleItem({ disabled: true, focused: true })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[0].className).toBe(
    MergeClassNames.mergeClassNames(ClassNames.ExtensionListItem, ClassNames.ExtensionActive, ClassNames.ExtensionListItemDisabled),
  )
})

test('sets icon img with correct properties', () => {
  const item = createMockVisibleItem({ icon: 'custom-icon.png' })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[1]).toStrictEqual({
    childCount: 0,
    className: ClassNames.ExtensionListItemIcon,
    role: AriaRoles.None,
    src: 'custom-icon.png',
    type: VirtualDomElements.Img,
  })
})

test('sets detail div with correct className', () => {
  const item = createMockVisibleItem()
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[2]).toStrictEqual({
    childCount: 3,
    className: ClassNames.ExtensionListItemDetail,
    type: VirtualDomElements.Div,
  })
})

test('sets name div with correct className', () => {
  const item = createMockVisibleItem()
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[3]).toStrictEqual({
    childCount: 1,
    className: ClassNames.ExtensionListItemName,
    type: VirtualDomElements.Div,
  })
})

test('sets name text correctly', () => {
  const item = createMockVisibleItem({ name: 'Custom Extension Name' })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[4]).toStrictEqual(text('Custom Extension Name'))
})

test('sets description div with correct className', () => {
  const item = createMockVisibleItem()
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[5]).toStrictEqual({
    childCount: 1,
    className: ClassNames.ExtensionListItemDescription,
    type: VirtualDomElements.Div,
  })
})

test('sets description text correctly', () => {
  const item = createMockVisibleItem({ description: 'Custom Description' })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[6]).toStrictEqual(text('Custom Description'))
})

test('sets footer div with correct className', () => {
  const item = createMockVisibleItem()
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[7]).toStrictEqual({
    childCount: 2,
    className: ClassNames.ExtensionListItemFooter,
    type: VirtualDomElements.Div,
  })
})

test('sets author name div with correct className', () => {
  const item = createMockVisibleItem()
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[8]).toStrictEqual({
    childCount: 1,
    className: ClassNames.ExtensionListItemAuthorName,
    type: VirtualDomElements.Div,
  })
})

test('sets publisher text correctly', () => {
  const item = createMockVisibleItem({ publisher: 'Custom Publisher' })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[9]).toStrictEqual(text('Custom Publisher'))
})

test('sets actions div with correct className', () => {
  const item = createMockVisibleItem()
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[10]).toStrictEqual({
    childCount: 1,
    className: ClassNames.ExtensionActions,
    type: VirtualDomElements.Div,
  })
})

test('renders download count and rating in the footer', () => {
  const item = createMockVisibleItem({ builtin: false, downloadCount: '98,765', rating: '4.8' })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[7].childCount).toBe(3)
  expect(result.slice(10, 15)).toStrictEqual([
    {
      childCount: 2,
      className: ClassNames.ExtensionListItemMetadata,
      type: VirtualDomElements.Div,
    },
    {
      ariaLabel: 'Downloads: 98,765',
      childCount: 1,
      className: `${ClassNames.ExtensionListItemStatistic} ${ClassNames.ExtensionListItemDownloadCount}`,
      title: 'Downloads: 98,765',
      type: VirtualDomElements.Span,
    },
    text('98,765'),
    {
      ariaLabel: 'Rating: 4.8',
      childCount: 1,
      className: `${ClassNames.ExtensionListItemStatistic} ${ClassNames.ExtensionListItemRating}`,
      title: 'Rating: 4.8',
      type: VirtualDomElements.Span,
    },
    text('4.8'),
  ])
})

test('renders fallback statistics when marketplace data is unavailable', () => {
  const item = createMockVisibleItem({ builtin: false, downloadCount: undefined, rating: undefined })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[12]).toStrictEqual(text('n/a'))
  expect(result[14]).toStrictEqual(text('n/a'))
})

test('does not render download count or rating for builtin extensions', () => {
  const item = createMockVisibleItem({ builtin: true })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[7].childCount).toBe(2)
  expect(result.some(({ className }) => typeof className === 'string' && className.includes(ClassNames.ExtensionListItemMetadata))).toBe(false)
  expect(result.some(({ className }) => typeof className === 'string' && className.includes(ClassNames.ExtensionListItemDownloadCount))).toBe(false)
  expect(result.some(({ className }) => typeof className === 'string' && className.includes(ClassNames.ExtensionListItemRating))).toBe(false)
})

test('renders a linked extension indicator', () => {
  const item = createMockVisibleItem({ linked: true })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[2].childCount).toBe(4)
  expect(result.at(-1)).toStrictEqual({
    ariaLabel: 'Linked',
    childCount: 0,
    className: `${ClassNames.MaskIcon} MaskIconLinkExternal ${ClassNames.ExtensionListItemLinkedIcon}`,
    role: AriaRoles.Image,
    title: 'Extension is linked',
    type: VirtualDomElements.Div,
  })
})

test('handles all properties correctly together', () => {
  const item = createMockVisibleItem({
    description: 'Extension Description',
    focused: true,
    icon: 'icon.png',
    name: 'Extension Name',
    posInSet: 7,
    publisher: 'Publisher Name',
    setSize: 25,
    top: 350,
  })
  const result = GetExtensionsListItemVirtualDom.getExtensionListItemVirtualDom(item)

  expect(result[0].ariaPosInSet).toBe(7)
  expect(result[0].ariaSetSize).toBe(25)
  // expect(result[0].top).toBe(350)
  expect(result[0].id).toBe('ExtensionActive')
  expect(result[0].className).toBe(MergeClassNames.mergeClassNames(ClassNames.ExtensionListItem, ClassNames.ExtensionActive))
  expect(result[1].src).toBe('icon.png')
  expect(result[4]).toStrictEqual(text('Extension Name'))
  expect(result[6]).toStrictEqual(text('Extension Description'))
  expect(result[9]).toStrictEqual(text('Publisher Name'))
})
