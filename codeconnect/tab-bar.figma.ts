// url=https://www.figma.com/design/f2tSOfcWCn8dS1ePHl1uHh/Test-Figma2Code?node-id=25-265
// source=packages/ui/src/components/TabBar.tsx
// component=TabBar
import figma from 'figma'

const active = figma.selectedInstance.getEnum('Active', {
  Today: 'Today',
  Rhea: 'Rhea',
  Plan: 'Plan',
  You: 'You',
})
const tabs = [
  ['Today', 'cycle'],
  ['Rhea', 'chat'],
  ['Plan', 'calendar'],
  ['You', 'profile'],
]
const items = tabs
  .map(([label, icon]) => `<TabBarItem label="${label}" icon="${icon}"${label === active ? ' active' : ''} onPress={() => {}} />`)
  .join('\n  ')

export default {
  example: figma.tsx`<TabBar>
  ${items}
</TabBar>`,
  imports: ["import { TabBar, TabBarItem } from '@wanderly/ui'"],
  id: 'tab-bar',
  metadata: { nestable: true },
}
