// url=https://www.figma.com/design/f2tSOfcWCn8dS1ePHl1uHh/Test-Figma2Code?node-id=96-262
// source=packages/ui/src/companion/ChatBubble.tsx
// component=ChatBubble
import figma from 'figma'

const i = figma.selectedInstance
const from = i.getEnum('From', { me: 'me', rhea: 'rhea' })
const voice = i.getEnum('Voice', { true: true, false: false })
const layer = i.findText('message')
const text = layer.type === 'TEXT' ? layer.textContent : ''
const example =
  from === 'me' && voice
    ? figma.tsx`<ChatBubble from="me" voice={{ duration: '0:12', transcript: '${text}' }} />`
    : voice
      ? figma.tsx`<ChatBubble from="rhea" text="${text}" voice={{ duration: '0:09' }} onListen={play} />`
      : figma.tsx`<ChatBubble from="${from}" text="${text}" />`

export default {
  example,
  imports: ["import { ChatBubble } from '@wanderly/ui'"],
  id: 'chat-bubble',
  metadata: { nestable: true },
}
