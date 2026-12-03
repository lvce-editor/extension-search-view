import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { State } from '../State/State.ts'
import * as FocusId from '../FocusId/FocusId.ts'
import * as InputName from '../InputName/InputName.ts'

const getSelector = (focus: number): string => {
  switch (focus) {
    case FocusId.Input:
      return `[name="${InputName.Extensions}"]`
    case FocusId.List:
      return '.ListItems'
    default:
      return ''
  }
}

export const renderFocus = (newState: State): RenderCommand => {
  const { focus, uid } = newState
  if (!focus) {
    return []
  }
  const selector = getSelector(focus)
  return [ViewletCommand.FocusSelector, uid, selector]
}
