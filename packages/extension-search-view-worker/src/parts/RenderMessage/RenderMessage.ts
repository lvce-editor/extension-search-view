import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { State } from '../State/State.ts'
import * as RenderMethod from '../RenderMethod/RenderMethod.ts'

export const renderMessage = (newState: State): RenderCommand => {
  return [/* method */ RenderMethod.SetMessage, /* message */ newState.message]
}
