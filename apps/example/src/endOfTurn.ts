// Decides when you've stopped talking, from the microphone's loudness readings (dBFS, about ten a
// second). No fixed "loud enough" level: a voice is whatever stands out from this room's own noise.

export type Reading = { at: number; db: number };

export type Turn = {
  startedAt: number;
  // The last WINDOW_MS of readings, oldest first.
  readings: Reading[];
  // The room's noise level, once it has been heard on its own.
  room: number | null;
  // When a voice was last heard, or null if not yet.
  lastVoiceAt: number | null;
  // What the latest reading was judged by (for the log): the noise level, and the level of a voice.
  noise: number;
  threshold: number;
  // You talked and then stopped: time to answer.
  done: boolean;
};

// This much quiet after you've spoken ends your turn. Pauses inside a sentence are usually shorter.
const END_OF_TURN_MS = 1000;
// When your voice only just stands out from the noise, soft words get lost in it: wait longer.
const END_OF_TURN_NOISY_MS = 1400;
const CLEAR_VOICE_DB = 22;
// Loudness is judged over the last few seconds.
const WINDOW_MS = 5000;
// The microphone's first readings are unreliable while it warms up.
const WARM_UP_MS = 300;
// A voice is at least this much louder than the room...
const ABOVE_NOISE_DB = 7;
// ...and no more than this much quieter than the loudest recent talking (a TV behind you isn't you).
const BELOW_VOICE_DB = 20;
// Even in a silent room, anything quieter than this is rustling, not talking.
const MIN_VOICE_DB = -42;
// Room noise is steady: this many readings in a row (1 s) within a few dB. Talking goes up and down.
const STEADY_READINGS = 10;
const STEADY_DB = 7;
// Until the room has been heard on its own, assume it's no louder than this.
const UNKNOWN_ROOM_DB = -45;
// Noise that isn't steady may still creep up: about 1 dB a second.
const ROOM_RISE_DB = 0.1;
// The meter reports about -160 when it has no reading; that says nothing about the room.
const NO_READING_DB = -100;

export const startTurn = (at: number): Turn => ({
  startedAt: at,
  readings: [],
  room: null,
  lastVoiceAt: null,
  noise: UNKNOWN_ROOM_DB,
  threshold: MIN_VOICE_DB,
  done: false,
});

/** Adds one loudness reading and says whether the turn is over. Pure: returns a new Turn. */
export function hear(turn: Turn, reading: Reading): Turn {
  if (reading.at - turn.startedAt < WARM_UP_MS || reading.db < NO_READING_DB) return turn;
  const readings = [...turn.readings.filter((r) => reading.at - r.at <= WINDOW_MS), reading];

  // Second lowest and second highest, so one odd reading can't set the level.
  const sorted = readings.map((r) => r.db).sort((a, b) => a - b);
  const lowest = sorted[Math.min(1, sorted.length - 1)];
  const loudest = sorted[Math.max(0, sorted.length - 2)];

  const room = roomNoise(turn, readings, lowest, loudest);
  const noise = room ?? Math.min(lowest, UNKNOWN_ROOM_DB);
  const aboveRoom = Math.max(MIN_VOICE_DB, noise + ABOVE_NOISE_DB);
  const threshold = loudest > aboveRoom ? Math.max(aboveRoom, loudest - BELOW_VOICE_DB) : aboveRoom;

  // Judge the whole window again each time: what sounded like a voice at first may turn out to be
  // the room. One loud reading alone is a click or a knock, so a voice needs another close by.
  const loud = readings.map((r) => r.db > threshold);
  const voice = readings.findLast((_, i) => loud[i] && (loud[i - 1] || loud[i - 2] || loud[i + 1] || loud[i + 2]));
  const heardEarlier = turn.lastVoiceAt !== null && turn.lastVoiceAt < readings[0].at;
  const lastVoiceAt = voice?.at ?? (heardEarlier ? turn.lastVoiceAt : null);

  const wait = loudest - noise >= CLEAR_VOICE_DB ? END_OF_TURN_MS : END_OF_TURN_NOISY_MS;
  // If this very reading is loud, you may be starting again: wait for the next one.
  const done = lastVoiceAt !== null && !loud[loud.length - 1] && reading.at - lastVoiceAt >= wait;
  return { ...turn, readings, room, lastVoiceAt, noise, threshold, done };
}

/** The room's own noise level, or null while there has been nothing steady enough to tell. */
function roomNoise(turn: Turn, readings: Reading[], lowest: number, loudest: number): number | null {
  const recent = readings.slice(-STEADY_READINGS).map((r) => r.db);
  const recentMax = Math.max(...recent);
  const recentMin = Math.min(...recent);
  const steady = recent.length === STEADY_READINGS && recentMax - recentMin <= STEADY_DB;
  // After you've talked, a steady second must also be quieter than your voice: it could be a long
  // "mmm". A whole steady window can only be the room.
  const quieterThanVoice = turn.lastVoiceAt === null || recentMax <= loudest - STEADY_DB;
  const wholeWindow = readings[readings.length - 1].at - readings[0].at >= WINDOW_MS * 0.9 && loudest - lowest <= STEADY_DB;
  if ((steady && quieterThanVoice) || wholeWindow) return Math.max(recentMin, lowest);
  return turn.room === null ? null : Math.min(lowest, turn.room + ROOM_RISE_DB);
}
