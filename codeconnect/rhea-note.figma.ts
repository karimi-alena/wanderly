// url=https://www.figma.com/design/f2tSOfcWCn8dS1ePHl1uHh/Test-Figma2Code?node-id=96-212
// source=packages/ui/src/companion/RheaNote.tsx
// component=RheaNote
import figma from 'figma'

const message = figma.selectedInstance.getString('Message')
export default {
  example: figma.tsx`<RheaNote text="${message}" onPress={() => router.push('/rhea')} />`,
  imports: ["import { RheaNote } from '@wanderly/ui'"],
  id: 'rhea-note',
  metadata: { nestable: true },
}
