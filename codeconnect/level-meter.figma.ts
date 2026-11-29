// url=https://www.figma.com/design/f2tSOfcWCn8dS1ePHl1uHh/Test-Figma2Code?node-id=95-233
// source=packages/ui/src/companion/LevelMeter.tsx
// component=LevelMeter
import figma from 'figma'

const label = figma.selectedInstance.getString('Label')
// The value word comes from the forecast (0–1); Figma only shows the drawn level.
export default {
  example: figma.tsx`<LevelMeter label="${label}" value={levels.${label.toLowerCase()}} />`,
  imports: ["import { LevelMeter } from '@wanderly/ui'"],
  id: 'level-meter',
  metadata: { nestable: true },
}
