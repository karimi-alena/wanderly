import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useProfile } from './profile';
import { replyTo, type RheaReply } from './rhea';

export type Message = {
  id: string;
  from: 'me' | 'rhea' | 'system';
  text?: string;
  voice?: { duration: string; transcript?: string };
  replies?: string[];
};

type ChatState = {
  messages: Message[];
  thinking: boolean;
  send: (text: string) => void;
  /** Demo voice message: a scripted transcript until speech-to-text is connected. */
  sendVoice: () => void;
};

const ChatContext = createContext<ChatState | null>(null);
let seq = 0;
const id = () => `m${++seq}`;

const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

export function ChatProvider({ children }: { children: ReactNode }) {
  const { name, cycle, events } = useProfile();
  const [messages, setMessages] = useState<Message[]>([
    { id: id(), from: 'rhea', text: `Hi ${name} 💗 I'm here whenever you need me. How are you feeling today?` },
  ]);
  const [thinking, setThinking] = useState(false);
  const [voiceCount, setVoiceCount] = useState(0);

  const answer = useCallback(
    (said: string) => {
      setThinking(true);
      setTimeout(() => {
        const out: Message[] = replyTo(said, cycle, events).map((r: RheaReply) =>
          r.memory ? { id: id(), from: 'system', text: r.memory } : { id: id(), from: 'rhea', text: r.text, voice: r.voice, replies: r.replies },
        );
        setMessages((m) => [...m, ...out]);
        setThinking(false);
      }, 900);
    },
    [cycle, events],
  );

  const value = useMemo<ChatState>(
    () => ({
      messages,
      thinking,
      send: (text) => {
        const trimmed = text.trim();
        if (!trimmed) return;
        setMessages((m) => [...m, { id: id(), from: 'me', text: trimmed }]);
        answer(trimmed);
      },
      sendVoice: () => {
        const wedding = events.find((e) => /wedding/i.test(e.title));
        const demo = [
          ...(wedding ? [{ duration: '0:12', transcript: `Also, ${wedding.title.replace("'s wedding", '')}'s wedding is on the ${ordinal(wedding.date.getDate())} and I'm already nervous` }] : []),
          { duration: '0:07', transcript: 'Honestly, today was a lot' },
        ];
        const v = demo[Math.min(voiceCount, demo.length - 1)];
        setVoiceCount((c) => c + 1);
        setMessages((m) => [...m, { id: id(), from: 'me', voice: v }]);
        answer(v.transcript);
      },
    }),
    [messages, thinking, answer, voiceCount, events],
  );
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat(): ChatState {
  const c = useContext(ChatContext);
  if (!c) throw new Error('useChat() must be used inside <ChatProvider>.');
  return c;
}
