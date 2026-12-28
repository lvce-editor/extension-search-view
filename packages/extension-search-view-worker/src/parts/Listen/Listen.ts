import { initializeDialogWorker } from '../InitializeDialogWorker/InitializeDialogWorker.ts';
import { initializeRendererWorker } from '../InitializeRendererWorker/InitializeRendererWorker.ts';

export const listen = async (): Promise<void> => {

  await Promise.all([

    initializeRendererWorker(),
    initializeDialogWorker()
  ])

}
