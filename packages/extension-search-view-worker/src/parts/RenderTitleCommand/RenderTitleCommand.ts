import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { State } from '../State/State.ts'
import * as RenderTitle from '../RenderTitle/RenderTitle.ts'

export const renderTitleCommand = (newState: State): RenderCommand => {
  if (newState.parentUid === undefined) {
    return []
  }
  return ['Viewlet.send', newState.parentUid, 'setTitle', RenderTitle.renderTitle(newState)]
}
