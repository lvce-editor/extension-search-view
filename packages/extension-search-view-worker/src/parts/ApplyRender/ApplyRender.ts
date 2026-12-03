import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { State } from '../State/State.ts'
import * as GetRenderer from '../GetRenderer/GetRenderer.ts'

export const applyRender = (oldState: State, newState: State, diffResult: readonly number[]): readonly RenderCommand[] => {
  const commands: RenderCommand[] = []
  for (const item of diffResult) {
    const fn = GetRenderer.getRenderer(item)
    commands.push(fn(newState, oldState))
  }
  return commands
}
