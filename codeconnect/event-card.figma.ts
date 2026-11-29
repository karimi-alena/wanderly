// url=https://www.figma.com/design/f2tSOfcWCn8dS1ePHl1uHh/Test-Figma2Code?node-id=96-220
// source=packages/ui/src/companion/EventCard.tsx
// component=EventCard
import figma from 'figma'

const i = figma.selectedInstance
export default {
  example: figma.tsx`<EventCard meta="${i.getString('Meta')}" title="${i.getString('Title')}" plan="${i.getString('Plan')}" onPress={() => {}} />`,
  imports: ["import { EventCard } from '@wanderly/ui'"],
  id: 'event-card',
  metadata: { nestable: true },
}
