import type { AsyncCommandContext } from '@lvce-editor/viewlet-registry'
import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { State } from '../State/State.ts'
import * as GetAllExtensions from '../GetAllExtensions/GetAllExtensions.ts'
import * as NormalizeExtensions from '../NormalizeExtensions/NormalizeExtensions.ts'
import * as PlatformType from '../PlatformType/PlatformType.ts'

const pendingRefreshes = new Map<number, Promise<void>>()

const hasExtensionChanges = async (platform: number): Promise<boolean> => {
  if (platform === PlatformType.Web) {
    return false
  }
  try {
    const changed = await ExtensionManagementWorker.invoke('Extensions.checkForExtensionChanges')
    return changed === true
  } catch {
    // Older extension management workers cannot detect external extension changes.
    return false
  }
}

const refresh = async (context: AsyncCommandContext<State>): Promise<void> => {
  const { assetDir, platform } = context.getState()
  if (!(await hasExtensionChanges(platform))) {
    return
  }
  const allExtensions = await GetAllExtensions.getAllExtensions(assetDir, platform)
  const normalized = NormalizeExtensions.normalizeExtensions(allExtensions, platform, assetDir)
  await context.updateState((state) => ({
    ...state,
    allExtensions: normalized,
  }))
}

const refreshAndRelease = async (context: AsyncCommandContext<State>, uid: number): Promise<void> => {
  try {
    await refresh(context)
  } finally {
    pendingRefreshes.delete(uid)
  }
}

// Extensions can be installed or removed by another process, for example `lvce install`.
export const refreshExtensionsIfChanged = (context: AsyncCommandContext<State>): Promise<void> => {
  const { uid } = context.getState()
  const pending = pendingRefreshes.get(uid)
  if (pending) {
    return pending
  }
  const promise = refreshAndRelease(context, uid)
  pendingRefreshes.set(uid, promise)
  return promise
}
