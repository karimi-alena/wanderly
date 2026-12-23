// Simulated rooms, one loudness reading every 100 ms, compared with the old fixed-level rule.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { hear, startTurn } from './endOfTurn.ts';

const TICK_MS = 100;
const MAX_MS = 60_000;

/** Repeatable random numbers, 0–1. */
function random(seed: number) {
  let x = seed;
  return () => {
    x = (x * 16807) % 2147483647;
    return x / 2147483647;
  };
}

type Part = { talk: number } | { quiet: number };
type Room = (at: number, rnd: () => number) => number;

const steady = (db: number): Room => (_, rnd) => db + (rnd() - 0.5) * 5;
const quietRoom = steady(-55);
const fan = steady(-31);
// Swings like a TV or people behind you: often above the old -38 level, never as loud as you.
const tv: Room = (at, rnd) => -40 + 8 * Math.sin(at / 330) + (rnd() - 0.5) * 6;

/** Your voice: syllables that swing up and down, with a short dip between words. */
const voice = (at: number, rnd: () => number, loudness: number) =>
  at % 700 >= 600 ? loudness - 16 : loudness - 5 + 4 * Math.sin(at / 90) + (rnd() - 0.5) * 6;

/** Loudness readings for the parts, followed by the room alone until the time limit. */
function levels(room: Room, parts: Part[], { loudness = -16, seed = 7 } = {}) {
  const rnd = random(seed);
  const out: number[] = [];
  const add = (ms: number, talking: boolean) => {
    for (let i = 0; i < ms / TICK_MS; i++) {
      const at = out.length * TICK_MS;
      const background = room(at, rnd);
      out.push(talking ? Math.max(background, voice(at, rnd, loudness)) : background);
    }
  };
  for (const p of parts) 'talk' in p ? add(p.talk, true) : add(p.quiet, false);
  const stoppedAt = out.length * TICK_MS;
  add(MAX_MS - stoppedAt, false);
  return { db: out, stoppedAt };
}

/** When the turn ends, in ms, or null if it runs to the time limit. */
function endsAt(db: number[]) {
  let turn = startTurn(0);
  for (let i = 0; i < db.length; i++) {
    turn = hear(turn, { at: i * TICK_MS, db: db[i] });
    if (turn.done) return { at: i * TICK_MS, spoke: turn.lastVoiceAt !== null };
  }
  return { at: null, spoke: turn.lastVoiceAt !== null };
}

/** The rule this replaced: anything above -38 dB is talking, 1.4 s without it ends the turn. */
function oldEndsAt(db: number[]) {
  let spoke = false;
  let lastLoud = 0;
  for (let i = 0; i < db.length; i++) {
    const at = i * TICK_MS;
    if (db[i] > -38) {
      spoke = true;
      lastLoud = at;
    }
    if (spoke && at - lastLoud > 1400) return at;
  }
  return null;
}

const sentence: Part[] = [{ quiet: 1000 }, { talk: 4000 }];
const seeds = [...Array(50)].map((_, i) => i * 101 + 1);
const show = (ms: number | null, stoppedAt: number) => (ms === null ? 'never (60 s limit)' : `${((ms - stoppedAt) / 1000).toFixed(1)} s`);

for (const [name, room] of [['quiet room', quietRoom], ['fan noise', fan], ['TV in the background', tv]] as const) {
  test(`${name}: ends within 1.5 s of you stopping`, (t) => {
    const before: (number | null)[] = [];
    const after: number[] = [];
    for (const seed of seeds) {
      const { db, stoppedAt } = levels(room, sentence, { seed });
      const { at } = endsAt(db);
      assert.ok(at !== null, `seed ${seed} never ended`);
      const wait = at - stoppedAt;
      assert.ok(wait >= 700 && wait <= 1500, `seed ${seed} ended ${wait} ms after talking stopped`);
      after.push(at);
      before.push(oldEndsAt(db));
    }
    const { stoppedAt } = levels(room, sentence);
    const slowest = before.includes(null) ? null : Math.max(...(before as number[]));
    t.diagnostic(`slowest of ${seeds.length}: before ${show(slowest, stoppedAt)}, after ${show(Math.max(...after), stoppedAt)}`);
  });

  test(`${name}: a pause in the middle of a sentence doesn't end the turn`, () => {
    for (const seed of seeds) {
      const { db, stoppedAt } = levels(room, [{ quiet: 500 }, { talk: 2000 }, { quiet: 700 }, { talk: 2000 }], { seed });
      const { at } = endsAt(db);
      assert.ok(at !== null && at > stoppedAt, `seed ${seed} ended at ${at}, still talking until ${stoppedAt}`);
    }
  });

  test(`${name}: talking for 30 seconds without a break isn't cut off`, () => {
    for (const seed of seeds) {
      const { db, stoppedAt } = levels(room, [{ talk: 30_000 }], { seed });
      const { at } = endsAt(db);
      assert.ok(at !== null && at > stoppedAt, `seed ${seed} ended at ${at}`);
    }
  });
}

for (const [name, room] of [['quiet room', quietRoom], ['fan noise', fan]] as const) {
  test(`${name}: no speech keeps listening and counts as nothing said`, () => {
    for (const seed of seeds) assert.deepEqual(endsAt(levels(room, [], { seed }).db), { at: null, spoke: false });
  });
}

test('a quick "yes" the moment listening starts is heard', () => {
  for (const seed of seeds) {
    const { db, stoppedAt } = levels(quietRoom, [{ talk: 600 }], { seed });
    const { at } = endsAt(db);
    assert.ok(at !== null && at - stoppedAt <= 1300, `seed ${seed} ended at ${at}`);
  }
});

test('a soft voice in a quiet room is heard', () => {
  const { db, stoppedAt } = levels(quietRoom, sentence, { loudness: -36 });
  assert.ok(Math.max(...db) < -30);
  const { at } = endsAt(db);
  assert.ok(at !== null && at - stoppedAt <= 1300, `ended at ${at}`);
});

test('a knock is not a voice, and does not hold the turn open', () => {
  const silent = levels(quietRoom, []).db;
  silent[30] = -10;
  assert.equal(endsAt(silent).spoke, false);

  const { db, stoppedAt } = levels(quietRoom, sentence);
  db[stoppedAt / TICK_MS + 5] = -20;
  const { at } = endsAt(db);
  assert.ok(at !== null && at - stoppedAt <= 1300, `ended at ${at}`);
});

test('an even, unbroken voice from the first moment is not mistaken for noise', () => {
  const even: Room = (at, rnd) => (at % 1000 >= 900 ? -25 - 3 * rnd() : -21 + 2 * Math.sin(at / 90) + (rnd() - 0.5) * 4);
  for (const seed of seeds) {
    const { at } = endsAt(levels((at, rnd) => (at < 10_000 ? even : quietRoom)(at, rnd), [], { seed }).db);
    assert.ok(at !== null && at >= 10_000 && at <= 11_500, `seed ${seed} ended at ${at}`);
  }
});

test('a fan that starts mid-turn delays the end by seconds, not until the limit', () => {
  const { db, stoppedAt } = levels((at, rnd) => (at < 4000 ? quietRoom : fan)(at, rnd), sentence);
  const { at } = endsAt(db);
  assert.ok(at !== null && at - stoppedAt <= 6000, `ended at ${at}`);
});

test('missing meter readings are ignored', () => {
  const { db, stoppedAt } = levels(fan, sentence);
  for (let i = 0; i < 6; i++) db[i] = -160;
  const { at } = endsAt(db);
  assert.ok(at !== null && at - stoppedAt <= 1300, `ended at ${at}`);
});
