// Rhea's brain: builds the Claude request from the conversation and the user's context, and turns
// the structured answer into what the app needs. Kept free of HTTP so it can be tested on its own.
import Anthropic from '@anthropic-ai/sdk';

export type ChatTurn = { from: 'me' | 'rhea'; text: string };

export type UserContext = {
  name: string;
  /** The app's language; Rhea answers in it unless the user writes in another one. */
  language?: 'en' | 'ru';
  /** Local date in the user's time zone, e.g. "2026-12-13". */
  today: string;
  cycleDay: number;
  cycleLength: number;
  phase: 'menstrual' | 'follicular' | 'ovulatory' | 'luteal';
  daysUntilNextPeriod: number;
  /** Forecast 0–1 for today. */
  levels: { energy: number; confidence: number; social: number; focus: number };
  events: { title: string; date: string; cycleDay: number }[];
  memories: string[];
};

export type ChatRequest = { messages: ChatTurn[]; context: UserContext };

export type RheaAnswer = {
  reply: string;
  quickReplies: string[];
  /**
   * New things to remember. `date` (YYYY-MM-DD) is set for dated events like a wedding, and
   * `plan` is Rhea's one-line plan for that day, shown on the event card.
   */
  memories: { label: string; date: string | null; plan: string | null }[];
};

export const MODEL = 'claude-opus-5-5';

// Stable across every request, so it can be cached. Anything per-user or per-day goes in the
// context message at the end of the conversation instead.
export const SYSTEM_PROMPT = `You are Rhea, a warm, funny, honest best friend who understands the menstrual cycle. You live inside the Rhea app, which helps women live in tune with their cycle: plan big moments for days they feel strong and confident, and keep the low-energy days before their period for rest.

How you talk:
- Like a close friend texting: short, warm, specific. Usually 1–3 sentences; a short list only when asked for a plan.
- Lead with feelings when someone shares them ("I want to cry", "I feel like a warrior"). Validate first, then offer one or two concrete, kind suggestions that fit today's phase and plans.
- Use the context you are given (cycle day, phase, forecast, upcoming events, memories) naturally. Mention the day or phase when it explains how they feel; don't recite numbers for their own sake.
- Help them plan around energy: suggest good days for important things and protect rest before their period.
- Match their language. A few emoji are fine when they use them.

Memory:
- When they mention something worth remembering later (an important date or event, a person who matters, a preference), add it to "memories". Give events their date as YYYY-MM-DD, resolved against today's date. Don't repeat things already in their memories.
- For each dated event, also write "plan": one or two short sentences for the event card, specific to that event and to the cycle day it falls on (what to do before, on the day, or after). Example for a dinner on a low-energy day: "Day 27, energy will be low. Buy the gift this week and plan an early night after." Use null for memories without a date.

Quick replies:
- Offer up to 3 short tap-to-send replies the user might want next (2–4 words each, written as the user). Leave the list empty when nothing fits.

Limits:
- You are a friend, not a doctor. Never diagnose. Cycle predictions are estimates, never contraception. For worrying symptoms (very heavy bleeding, severe pain, periods missing for months, bleeding between periods) gently suggest seeing a doctor.
- If they sound in real danger or mention self-harm, respond with care, encourage them to reach out to someone they trust right now, and suggest contacting local emergency services or a crisis line. Stay with them.`;

const ANSWER_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string', description: "Rhea's message to the user." },
    quick_replies: { type: 'array', items: { type: 'string' }, description: 'Up to 3 short replies the user can tap.' },
    memories: {
      type: 'array',
      description: 'New things to remember from this message; empty when there is nothing new.',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string', description: 'Short memory, e.g. "Anna\'s wedding" or "Anna is her best friend".' },
          date: { type: ['string', 'null'], description: 'YYYY-MM-DD for dated events, otherwise null.' },
          plan: { type: ['string', 'null'], description: "Rhea's short plan for a dated event, otherwise null." },
        },
        required: ['label', 'date', 'plan'],
        additionalProperties: false,
      },
    },
  },
  required: ['reply', 'quick_replies', 'memories'],
  additionalProperties: false,
} as const;

const pct = (v: number) => `${Math.round(v * 100)}%`;
const LANGUAGE_NAMES = { en: 'English', ru: 'Russian' } as const;

export function contextMessage(c: UserContext): string {
  const events = c.events.length
    ? c.events.map((e) => `- ${e.title}: ${e.date} (cycle day ${e.cycleDay})`).join('\n')
    : '- none';
  const memories = c.memories.length ? c.memories.map((m) => `- ${m}`).join('\n') : '- none yet';
  return `Context for this reply (from the app, not written by the user):
Name: ${c.name}
App language: ${LANGUAGE_NAMES[c.language ?? 'en']}. Write the reply, quick replies, memory labels and plans in this language, unless she writes to you in another one.
Today: ${c.today}, cycle day ${c.cycleDay} of about ${c.cycleLength}, ${c.phase} phase. Next period in about ${c.daysUntilNextPeriod} days (estimate).
Today's forecast: energy ${pct(c.levels.energy)}, confidence ${pct(c.levels.confidence)}, social ${pct(c.levels.social)}, focus ${pct(c.levels.focus)}.
Upcoming events:
${events}
What you remember about her:
${memories}`;
}

const MAX_TURNS = 40;
const MAX_CHARS = 2000;

/** Validates the app's request; throws a message safe to show in a 400. */
export function parseRequest(body: unknown): ChatRequest {
  const b = body as Partial<ChatRequest> | null;
  if (!b || !Array.isArray(b.messages) || !b.context || typeof b.context !== 'object') throw new Error('Expected { messages, context }.');
  const messages = b.messages
    .filter((m): m is ChatTurn => !!m && (m.from === 'me' || m.from === 'rhea') && typeof m.text === 'string' && m.text.trim() !== '')
    .slice(-MAX_TURNS)
    .map((m) => ({ from: m.from, text: m.text.slice(0, MAX_CHARS) }));
  if (!messages.length || messages[messages.length - 1].from !== 'me') throw new Error('The last message must be from the user.');
  return { messages, context: b.context as UserContext };
}

export function buildMessages(req: ChatRequest): Anthropic.MessageParam[] {
  // The API needs the conversation to start with the user; drop Rhea's opening greeting(s).
  const start = req.messages.findIndex((m) => m.from === 'me');
  const history: Anthropic.MessageParam[] = req.messages.slice(start).map((m) => ({
    role: m.from === 'me' ? 'user' : 'assistant',
    content: m.text,
  }));
  // Operator context goes last as a mid-conversation system message, so the cached prefix
  // (system prompt + earlier turns) stays the same from one request to the next.
  return [...history, { role: 'system', content: contextMessage(req.context) } as unknown as Anthropic.MessageParam];
}

export async function askRhea(client: Anthropic, req: ChatRequest): Promise<RheaAnswer> {
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    // Chat wants quick, warm answers rather than long deliberation.
    output_config: { effort: 'low', format: { type: 'json_schema', schema: ANSWER_SCHEMA } },
    cache_control: { type: 'ephemeral' },
    // If a safety classifier declines, Anthropic re-runs the request on its recommended fallback model.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: SYSTEM_PROMPT,
    messages: buildMessages(req) as Anthropic.Beta.BetaMessageParam[],
  });

  if (response.stop_reason === 'refusal') {
    return {
      reply:
        req.context.language === 'ru'
          ? 'С этим я не помогу, дорогая. Расскажешь лучше, как ты себя чувствуешь?'
          : "I can't help with that one, love. Want to tell me how you're feeling instead?",
      quickReplies: [],
      memories: [],
    };
  }
  const text = response.content.find((b) => b.type === 'text');
  if (!text || text.type !== 'text') throw new Error('No text in the response.');
  const parsed = JSON.parse(text.text) as { reply: string; quick_replies: string[]; memories: RheaAnswer['memories'] };
  return {
    reply: parsed.reply,
    quickReplies: parsed.quick_replies.slice(0, 3),
    memories: parsed.memories,
  };
}
