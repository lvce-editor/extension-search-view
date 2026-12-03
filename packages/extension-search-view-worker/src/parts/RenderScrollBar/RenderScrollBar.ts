import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { State } from '../State/State.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import * as GetListHeight from '../GetListHeight/GetListHeight.ts'
import * as GetScrollBarSize from '../GetScrollBarSize/GetScrollBarSize.ts'
import * as MergeClassNames from '../MergeClassNames/MergeClassNames.ts'
import * as Px from '../Px/Px.ts'
import * as RenderMethod from '../RenderMethod/RenderMethod.ts'
import * as ScrollBarFunctions from '../ScrollBarFunctions/ScrollBarFunctions.ts'

export const renderScrollBar = (newState: State): RenderCommand => {
  const availableHeight = newState.height - newState.headerHeight
  const listHeight = GetListHeight.getListHeight(newState.items.length, newState.itemHeight, availableHeight)
  const total = newState.items.length
  const contentHeight = total * newState.itemHeight
  const scrollBarHeight = GetScrollBarSize.getScrollBarSize(listHeight, contentHeight, newState.minimumSliderSize)
  const scrollBarY = ScrollBarFunctions.getScrollBarY(newState.deltaY, newState.finalDeltaY, listHeight, scrollBarHeight)
  const roundedScrollBarY = Math.round(scrollBarY)
  const heightString = Px.px(scrollBarHeight)
  const translateString = Px.position(0, roundedScrollBarY)
  const className = MergeClassNames.mergeClassNames(ClassNames.ScrollBarThumb, newState.scrollBarActive ? ClassNames.ScrollBarThumbActive : '')
  return [/* method */ RenderMethod.SetScrollBar, translateString, heightString, className]
}
