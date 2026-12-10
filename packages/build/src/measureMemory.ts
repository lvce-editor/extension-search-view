import { measureMemory } from '@lvce-editor/measure-memory'
import { join } from 'node:path'
import { root } from './root.ts'

// Main measured 554,460 bytes (Linux/Windows) and 554,532 bytes (macOS) in Chromium.
// The extensions.autoFadeScrollBar setting adds 1,292 bytes (0.23%): 555,752 / 555,824 bytes.
// Refreshing extensions installed by another process (lvce install) adds 992 bytes (0.18%): 556,744 / 556,816 bytes.
// Keep a 876-byte platform allowance above the macOS measurement.
const threshold = 557_700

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
