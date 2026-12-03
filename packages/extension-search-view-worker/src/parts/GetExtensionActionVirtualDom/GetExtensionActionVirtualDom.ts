import { VirtualDomElements } from '@lvce-editor/virtual-dom-worker'
import type { ExtensionAction } from '../ExtensionAction/ExtensionAction.ts'
import type { VirtualDomNode } from '../VirtualDomNode/VirtualDomNode.ts'
import * as ClassNames from '../ClassNames/ClassNames.ts'
import { text } from '../VirtualDomHelpers/VirtualDomHelpers.ts'

export const getExtensionActionVirtualDom = (action: ExtensionAction, id: string): readonly VirtualDomNode[] => {
  return [
    {
      childCount: 1,
      className: ClassNames.ExtensionInstallButton,
      disabled: action.disabled,
      name: id,
      onClick: action.onClick,
      type: VirtualDomElements.Button,
    },
    text(action.label),
  ]
}
