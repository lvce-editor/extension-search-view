import type { State } from '../State/State.ts'
import * as GetAllExtensions from '../GetAllExtensions/GetAllExtensions.ts'
import * as HandleChange from '../HandleChange/HandleChange.ts'
import * as NormalizeExtensions from '../NormalizeExtensions/NormalizeExtensions.ts'

export const handleExtensionsChanged = async (state: State): Promise<State> => {
  const { assetDir, platform } = state
  const allExtensions = await GetAllExtensions.getAllExtensions(assetDir, platform)
  const normalized = NormalizeExtensions.normalizeExtensions(allExtensions, platform, assetDir)
  return HandleChange.handleChange(
    {
      // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through WrapCommand.wrapCommand, which only passes the captured state; moving to a latest-state API is a separate refactor
      ...state,
      allExtensions: normalized,
    },
    {},
  )
}
