import { measureMemory } from '@lvce-editor/measure-memory'
import { join } from 'node:path'
import { root } from './root.ts'

// Main measured 554,460 bytes (Linux/Windows) and 554,532 bytes (macOS) in Chromium.
// The extensions.autoFadeScrollBar setting adds 1,292 bytes (0.23%): 555,752 / 555,824 bytes.
// Refreshing extensions installed by another process (lvce install) adds 992 bytes (0.18%): 556,744 / 556,816 bytes.
// Combining @category with other filters (#795) brought Linux to 557,268 bytes.
// The @mcpservers filter adds 392 bytes (0.07%): 557,660 bytes (Linux) and 557,732 bytes (macOS).
// Dependency update in PR #800 (@lvce-editor/rpc 6.30.0, @lvce-editor/virtual-dom-worker 11.27.0,
// @lvce-editor/viewlet-registry 5.18.0) measured 567,328 bytes on Linux (+9,572 bytes over main's 557,756).
// Attribution is not isolated: pinning @lvce-editor/rpc back to 6.24.0 trips the TypeScript instantiation gate.
// Keep the 876-byte platform allowance above the Linux measurement; macOS was not measured for this change.
// Splitting listen into initializeRendererWorker and initializeDialogWorker (PR #802) measured 568,800 bytes
// on Linux, +1,536 bytes (+0.27%) over main's 567,264 measured in the same environment (main Listen.ts swapped in).
// Raised the threshold to that measurement plus the 876-byte platform allowance: 569,676 bytes.
const threshold = 569_676

const instantiations = 5_000

const instantiationsPath = join(root, 'packages', 'extension-search-view-worker')

const workerPath = join(root, '.tmp/dist/dist/extensionSearchViewWorkerMain.js')

const playwrightPath = import.meta.resolve('../../../node_modules/playwright/index.mjs')

await measureMemory({
  playwrightPath,
  workerPath,
  threshold,
  instantiations,
  instantiationsPath,
})
