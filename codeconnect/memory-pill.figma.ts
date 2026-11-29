// url=https://www.figma.com/design/f2tSOfcWCn8dS1ePHl1uHh/Test-Figma2Code?node-id=95-239
// source=packages/ui/src/companion/MemoryPill.tsx
// component=MemoryPill
import figma from 'figma'

export default {
  example: figma.tsx`<MemoryPill label="${figma.selectedInstance.getString('Label')}" />`,
  imports: ["import { MemoryPill } from '@wanderly/ui'"],
  id: 'memory-pill',
  metadata: { nestable: true },
}
