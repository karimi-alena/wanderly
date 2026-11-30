import assert from 'node:assert/strict';
import { test } from 'node:test';
import type Anthropic from '@anthropic-ai/sdk';
import { askRhea, buildMessages, contextMessage, MODEL, parseRequest, type ChatRequest } from './rhea.ts';

const context: ChatRequest['context'] = {
  name: 'Mia',
  today: '2026-12-13',
  cycleDay: 18,
  cycleLength: 28,
  phase: 'luteal',
  daysUntilNextPeriod: 11,
  levels: { energy: 0.55, confidence: 0.65, social: 0.4, focus: 0.8 },
  events: [{ title: "Anna's wedding", date: '2026-12-19', cycleDay: 24 }],
  memories: ['Anna is her best friend'],
};

const request: ChatRequest = {
  context,
  messages: [
    { from: 'rhea', text: 'Hi Mia, how are you feeling today?' },
    { from: 'me', text: 'I feel like crying for no reason today' },
  ],
};

/** Stand-in for the Anthropic client that records the request and returns a canned answer. */
function fakeClient(answer: object, stop_reason = 'end_turn') {
  const calls: Record<string, unknown>[] = [];
  const client = {
    beta: {
      messages: {
        create: async (params: Record<string, unknown>) => {
          calls.push(params);
          return { stop_reason, content: [{ type: 'text', text: JSON.stringify(answer) }] };
        },
      },
    },
  } as unknown as Anthropic;
  return { client, calls };
}

test('rejects requests that do not end with the user', () => {
  assert.throws(() => parseRequest({ context, messages: [{ from: 'rhea', text: 'hi' }] }));
  assert.throws(() => parseRequest({ messages: [] }));
});

test('starts the conversation with the user and ends with the app context', () => {
  const msgs = buildMessages(parseRequest(request));
  assert.equal(msgs[0].role, 'user');
  assert.equal(msgs.at(-1)?.role, 'system' as never);
  assert.match(String(msgs.at(-1)?.content), /cycle day 18 of about 28, luteal phase/);
  assert.match(contextMessage(context), /Anna's wedding: 2026-12-19 \(cycle day 24\)/);
});

test('sends the expected request and maps the structured answer', async () => {
  const { client, calls } = fakeClient({
    reply: 'Day 18, love. Tears are allowed.',
    quick_replies: ['Make me a plan', 'Just listen', 'Not now', 'Extra'],
    memories: [{ label: "Anna's wedding", date: '2026-12-19', plan: 'Rest the day before.' }],
  });
  const answer = await askRhea(client, parseRequest(request));
  assert.equal(answer.reply, 'Day 18, love. Tears are allowed.');
  assert.deepEqual(answer.quickReplies, ['Make me a plan', 'Just listen', 'Not now']);
  assert.deepEqual(answer.memories, [{ label: "Anna's wedding", date: '2026-12-19', plan: 'Rest the day before.' }]);
  const sent = calls[0];
  assert.equal(sent.model, MODEL);
  assert.equal(sent.fallbacks, 'default');
  assert.deepEqual(sent.betas, ['server-side-fallback-2026-07-01']);
});

test('answers kindly when the request is declined', async () => {
  const { client } = fakeClient({}, 'refusal');
  const answer = await askRhea(client, parseRequest(request));
  assert.match(answer.reply, /how you're feeling/);
});

test('the context tells Rhea which language to answer in', () => {
  assert.match(contextMessage(context), /App language: English/);
  assert.match(contextMessage({ ...context, language: 'ru' }), /App language: Russian/);
});
