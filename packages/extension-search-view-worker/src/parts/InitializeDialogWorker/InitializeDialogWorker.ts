import { LazyTransferMessagePortRpcParent } from '@lvce-editor/rpc';
import { DialogWorker, RendererWorker } from '@lvce-editor/rpc-registry';

export const initializeDialogWorker = async (): Promise<void> => {



  const dialogRpc = await LazyTransferMessagePortRpcParent.create({
    commandMap: {},
    send: RendererWorker.sendMessagePortToDialogWorker,
  })
  DialogWorker.set(dialogRpc)
}
