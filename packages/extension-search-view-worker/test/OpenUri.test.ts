import { expect, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import * as OpenUri from '../src/parts/OpenUri/OpenUri.ts'

test('openUri calls Main.openUri with correct parameters', async () => {
  const uri = 'https://example.com'
  using mockRpc = RendererWorker.registerMockRpc({
    'Main.openUri'() {},
  })
  await OpenUri.openUri(uri)
  expect(mockRpc.invocations).toStrictEqual([['Main.openUri', { focus: undefined, uri }]])
})
