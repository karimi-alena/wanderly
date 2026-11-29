// url=https://www.figma.com/design/f2tSOfcWCn8dS1ePHl1uHh/Test-Figma2Code?node-id=95-225
// source=packages/ui/src/companion/PhaseTag.tsx
// component=PhaseTag
import figma from 'figma'

const phase = figma.selectedInstance.getEnum('Phase', { menstrual: 'menstrual', follicular: 'follicular', ovulatory: 'ovulatory', luteal: 'luteal' })

export default {
  example: figma.tsx`<PhaseTag phase="${phase}" />`,
  imports: ["import { PhaseTag } from '@wanderly/ui'"],
  id: 'phase-tag',
  metadata: { nestable: true },
}
