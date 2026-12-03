import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { State } from '../State/State.ts'
import * as GetExtensionHeaderVirtualDom from '../GetExtensionHeaderVirtualDom/GetExtensionHeaderVirtualDom.ts'
import * as GetInputActions from '../GetInputActions/GetInputActions.ts'

export const renderHeader = (newState: State): RenderCommand => {
  const actions = GetInputActions.getInputActions(newState.searchValue.length > 0)
  const dom = GetExtensionHeaderVirtualDom.getExtensionHeaderVirtualDom(
    newState.placeholder,
    actions,
    newState.completionItems,
    newState.completionFocusedIndex,
    newState.suggestOpen,
  )
  return ['setHeaderDom', dom]
}
