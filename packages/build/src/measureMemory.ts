import { measureMemory } from '@lvce-editor/measure-memory'
import { join } from 'node:path'
import { root } from './root.ts'

// Main measured 554,460 bytes (Linux/Windows) and 554,532 bytes (macOS) in Chromium.
// The extensions.autoFadeScrollBar setting adds 1,292 bytes (0.23%): 555,752 / 555,824 bytes.
// Refreshing extensions installed by another process (lvce install) adds 992 bytes (0.18%): 556,744 / 556,816 bytes.
// Combining @category with other filters (#795) brought Linux to 557,268 bytes.
// The @mcpservers filter adds 392 bytes (0.07%): 557,660 bytes (Linux) and 557,732 bytes (macOS).
// Keep a 876-byte platform allowance above the macOS measurement.
const threshold = 558_608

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
