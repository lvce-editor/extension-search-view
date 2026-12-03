import { ViewletCommand } from '@lvce-editor/constants'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as ApplyRender from '../ApplyRender/ApplyRender.ts'
import * as Diff2 from '../Diff2/Diff2.ts'
import * as ExtensionSearchViewStates from '../ExtensionSearchViewStates/ExtensionSearchViewStates.ts'
import * as RendererProcess from '../RendererProcess/RendererProcess.ts'

// The renderer worker owns the sidebar state, including its heading.
const isRendererWorkerCommand = (command: readonly unknown[]): boolean => {
  return command[0] === ViewletCommand.SetFocusContext || (command[0] === 'Viewlet.send' && command[2] === 'setTitle')
}

export const render3 = async (uid: number, diffResult: readonly number[]): Promise<readonly RenderCommand[]> => {
  const { newState, oldState } = ExtensionSearchViewStates.get(uid)
  // Commands can update state while the renderer worker is sending the diff back.
  const currentDiffResult = [...new Set([...Diff2.diff2(uid), ...diffResult])]
  ExtensionSearchViewStates.set(uid, newState, newState)
  const commands = ApplyRender.applyRender(oldState, newState, currentDiffResult)
  if (!RendererProcess.isConnected()) {
    return commands
  }
  const rendererWorkerCommands = commands.filter(isRendererWorkerCommand)
  const rendererProcessCommands = commands.filter((command) => !isRendererWorkerCommand(command))
  if (rendererProcessCommands.length === 0) {
    return rendererWorkerCommands
  }
  const transactionId = await RendererProcess.invoke('Viewlet.queueCommands', uid, rendererProcessCommands)
  return [...rendererWorkerCommands, ['Viewlet.commitPending', uid, transactionId]]
}
