// url=https://www.figma.com/design/f2tSOfcWCn8dS1ePHl1uHh/Test-Figma2Code?node-id=96-263
// source=packages/ui/src/companion/Composer.tsx
// component=Composer
import figma from 'figma'

export default {
  example: figma.tsx`<Composer value={draft} onChangeText={setDraft} onSend={send} onMicPressIn={startRecording} onMicPressOut={stopRecording} recording={recording} />`,
  imports: ["import { Composer } from '@wanderly/ui'"],
  id: 'composer',
  metadata: { nestable: true },
}
