import type { State } from '../State/State.ts'

const autoFadeScrollBarCss = `
.Extensions .List .ScrollBarThumb {
  opacity: 0;
  transition: opacity 800ms linear;
}

.Extensions .List:hover .ScrollBarThumb,
.Extensions .List .ScrollBar:active .ScrollBarThumb {
  opacity: 1;
  transition-duration: 100ms;
}

@media (prefers-reduced-motion: reduce) {
  .Extensions .List .ScrollBarThumb {
    transition: none;
  }
}
`

export const getAutoFadeScrollBarCss = (autoFadeScrollBar: boolean): string => {
  return autoFadeScrollBar ? autoFadeScrollBarCss : ''
}

export const getCss = (state: State): string => {
  const { autoFadeScrollBar, cursorOffset, deltaY, headerHeight, itemHeight, scrollBarHeight, scrollBarY, width } = state
  const relative = -(deltaY % itemHeight)
  const roundedScrollBarY = Math.round(scrollBarY)
  const maximumCompletionLeft = Math.max(8, width - 168)
  const completionLeft = Math.min(Math.round(8 + cursorOffset * 7.5), maximumCompletionLeft)
  const completionTop = Math.max(0, headerHeight - 10)
  return `.Extensions .ScrollBarThumb {
  height: ${scrollBarHeight}px;
  translate: 0 ${roundedScrollBarY}px;
}


/* TODO: avoid using negative margin. find a better way*/
.ExtensionListItem:nth-child(1) {
  margin-top: ${relative}px;
}

.ExtensionListItem {
  box-sizing: border-box;
  position: relative !important;
  flex-shrink: 0;
}

.ExtensionListItemLinkedIcon {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 14px;
  height: 14px;
  color: var(--WorkbenchForeground, rgb(188, 190, 190));
  opacity: 0.8;
}

.ExtensionListItemDisabled:not(.ExtensionActive) {
  background: color-mix(in srgb, var(--SideBarBackground, rgb(30, 35, 36)) 95%, black);
  color: var(--ExtensionDisabledForeground, color-mix(in srgb, var(--WorkbenchForeground) 70%, black));
}

.Extensions .ListItems {
  display: flex;
  flex-direction: column;
  gap: 0;
  overflow-y: hidden;
}

.ExtensionHeader {
  contain: layout style;
  position: relative;
  z-index: 1;
}

.ExtensionListItemFooter {
  justify-content: flex-end;
  padding-right: 2px;
}

.ExtensionListItemAuthorName {
  flex: 1;
}

.ExtensionActions {
  display: flex;
  gap: 6px;
}

.ExtensionActionButton {
  padding: 0 5px;
}

.ExtensionSearchCompletionWidget {
  position: absolute;
  left: ${completionLeft}px;
  top: ${completionTop}px;
  width: min(320px, calc(100% - ${completionLeft + 8}px));
  max-height: 240px;
  overflow-y: auto;
  z-index: 10;
  box-sizing: border-box;
  border: 1px solid var(--CompletionListBorder, #95a29d);
  background: var(--CompletionListBackground, #282e2f);
  color: var(--CompletionListForeground, white);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.36);
  font-size: 13px;
  line-height: 20px;
  user-select: none;
}

.ExtensionSearchCompletionItem {
  display: block;
  width: 100%;
  min-height: 20px;
  padding: 0 6px;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  line-height: inherit;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
}

.ExtensionSearchCompletionItem:hover {
  background: var(--CompletionListItemHoverBackground, rgba(64, 92, 80, 0.2));
}

.ExtensionSearchCompletionItemFocused {
  background: var(--CompletionListItemActiveBackground, #405c50);
  color: var(--CompletionListItemActiveForeground);
}

.ExtensionSearchCompletionHighlight {
  color: var(--CompletionHighlightForeground, #e1b974);
  font-weight: 700;
}
${getAutoFadeScrollBarCss(autoFadeScrollBar)}`
}
