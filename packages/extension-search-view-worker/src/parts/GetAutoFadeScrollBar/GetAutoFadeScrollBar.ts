import * as RendererWorker from '../RendererWorker/RendererWorker.ts'

export const autoFadeScrollBarSetting = 'extensions.autoFadeScrollBar'

export const getAutoFadeScrollBar = async (): Promise<boolean> => {
  try {
    const value = await RendererWorker.getPreference(autoFadeScrollBarSetting)
    return value === true
  } catch {
    return false
  }
}
