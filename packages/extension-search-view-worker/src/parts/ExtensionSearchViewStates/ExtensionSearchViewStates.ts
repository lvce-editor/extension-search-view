import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { State } from '../State/State.ts'

export const { clear, diff, dispose, get, getCommandIds, getKeys, registerCommands, set, wrapAsyncCommand, wrapCommand, wrapGetter } =
  ViewletRegistry.create<State>()
