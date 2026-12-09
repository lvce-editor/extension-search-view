import { expect, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as GetCss from '../src/parts/GetCss/GetCss.ts'

test('returns CSS with correct scrollbar thumb height and position', () => {
  const state = {
    ...createDefaultState(),
    deltaY: 0,
    itemHeight: 30,
    scrollBarHeight: 100,
    scrollBarY: 50,
  }
  const result = GetCss.getCss(state)
  expect(result).toContain('height: 100px;')
  expect(result).toContain('translate: 0 50px;')
})

test.each([
  { expected: 'margin-top: -15px;', name: 'returns CSS with correct list items translate', value: 45, value2: 50 },
  {
    expected: 'margin-top: 0px;',
    name: 'returns CSS with correct list items translate when deltaY is multiple of itemHeight',
    value: 60,
    value2: 50,
  },
  { expected: 'translate: 0 51px;', name: 'returns CSS with rounded scrollBarY', value: 0, value2: 50.7 },
] as const)('$name', ({ expected, value, value2 }) => {
  const state = {
    ...createDefaultState(),
    deltaY: value,
    itemHeight: 30,
    scrollBarHeight: 100,
    scrollBarY: value2,
  }
  const result = GetCss.getCss(state)
  expect(result).toContain(expected)
})

test('returns CSS with negative scrollBarY', () => {
  const state = {
    ...createDefaultState(),
    deltaY: 0,
    itemHeight: 30,
    scrollBarHeight: 100,
    scrollBarY: -20,
  }
  const result = GetCss.getCss(state)
  expect(result).toContain('translate: 0 -20px;')
})

test('returns CSS with large values', () => {
  const state = {
    ...createDefaultState(),
    deltaY: 1000,
    itemHeight: 50,
    scrollBarHeight: 500,
    scrollBarY: 250,
  }
  const result = GetCss.getCss(state)
  expect(result).toContain('height: 500px;')
  expect(result).toContain('translate: 0 250px;')
  expect(result).toContain('margin-top: 0px;')
})

test('returns CSS with fractional deltaY', () => {
  const state = {
    ...createDefaultState(),
    deltaY: 12.5,
    itemHeight: 30,
    scrollBarHeight: 100,
    scrollBarY: 50,
  }
  const result = GetCss.getCss(state)
  expect(result).toContain('margin-top: -12.5px;')
})

test('returns CSS with zero values', () => {
  const state = {
    ...createDefaultState(),
    deltaY: 0,
    itemHeight: 30,
    scrollBarHeight: 0,
    scrollBarY: 0,
  }
  const result = GetCss.getCss(state)
  expect(result).toContain('height: 0px;')
  expect(result).toContain('translate: 0 0px;')
})

test('returns CSS with VS Code-style extension action layout', () => {
  const result = GetCss.getCss(createDefaultState())

  expect(result).toContain(`.ExtensionListItemFooter {
  justify-content: flex-end;
  padding-right: 2px;
}`)
  expect(result).toContain(`.ExtensionListItemAuthorName {
  flex: 1;
}`)
  expect(result).toContain(`.ExtensionActions {
  display: flex;
  gap: 6px;
}`)
  expect(result).toContain(`.ExtensionActionButton {
  padding: 0 5px;
}`)
})

test('returns CSS with a readable foreground for disabled extension list items', () => {
  const result = GetCss.getCss(createDefaultState())

  expect(result).toContain(`.ExtensionListItemDisabled:not(.ExtensionActive) {
  background: color-mix(in srgb, var(--SideBarBackground, rgb(30, 35, 36)) 95%, black);
  color: var(--ExtensionDisabledForeground, color-mix(in srgb, var(--WorkbenchForeground) 70%, black));
}`)
})

test('keeps extension list item padding within the list width', () => {
  const result = GetCss.getCss(createDefaultState())

  expect(result).toContain(`.ExtensionListItem {
  box-sizing: border-box;
  position: relative !important;
  flex-shrink: 0;
}`)
})

test('positions the linked extension indicator at the top right', () => {
  const result = GetCss.getCss(createDefaultState())

  expect(result).toContain(`.ExtensionListItemLinkedIcon {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 14px;
  height: 14px;
  color: var(--WorkbenchForeground, rgb(188, 190, 190));
  opacity: 0.8;
}`)
})

test('does not fade the scrollbar by default', () => {
  const state = createDefaultState()
  const { autoFadeScrollBar } = state
  expect(autoFadeScrollBar).toBe(false)
  const result = GetCss.getCss(state)
  expect(result).not.toContain('opacity: 0;')
  expect(result).not.toContain('transition: opacity')
})

test('fades the scrollbar in on hover and out on mouse leave when auto fade is enabled', () => {
  const state = {
    ...createDefaultState(),
    autoFadeScrollBar: true,
  }
  const result = GetCss.getCss(state)
  expect(result).toContain(`.Extensions .List .ScrollBarThumb {
  opacity: 0;
  transition: opacity 800ms linear;
}`)
  expect(result).toContain(`.Extensions .List:hover .ScrollBarThumb,
.Extensions .List .ScrollBar:active .ScrollBarThumb {
  opacity: 1;
  transition-duration: 100ms;
}`)
})

test('getAutoFadeScrollBarCss returns an empty string when disabled', () => {
  expect(GetCss.getAutoFadeScrollBarCss(false)).toBe('')
})
