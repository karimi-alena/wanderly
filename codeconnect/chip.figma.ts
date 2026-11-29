// url=https://www.figma.com/design/f2tSOfcWCn8dS1ePHl1uHh/Test-Figma2Code?node-id=95-232
// source=packages/ui/src/companion/Chip.tsx
// component=Chip
import figma from 'figma'

const instance = figma.selectedInstance
const prop = figma.helpers.react.renderProp
const label = instance.getString('Label')
const leading = instance.getBoolean('Show leading') ? instance.getString('Leading') : undefined
const selected = instance.getEnum('Selected', { true: true, false: undefined })

export default {
  example: figma.tsx`<Chip${prop('leading', leading)}${prop('label', label)}${prop('selected', selected)} onPress={() => {}} />`,
  imports: ["import { Chip } from '@wanderly/ui'"],
  id: 'chip',
  metadata: { nestable: true },
}
