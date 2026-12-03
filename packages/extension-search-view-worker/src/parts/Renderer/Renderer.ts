import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { State } from '../State/State.ts'

export interface Renderer {
  (newState: State, oldState: State): RenderCommand
}
