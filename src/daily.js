// The daily puzzle: one of the built-in puzzles a day, the same one for everyone, numbered from the day it started
// (#1 was 4 Dec 2026). It's a reason to come back tomorrow, and something to send a friend: "Bento Daily #12 ✓ 👾 🚀"
// with a link that opens the same puzzle (takeitapart.app/try/?daily=12). Nothing is asked of an AI, and nothing is
// kept anywhere but your own progress (progress.dailies, by day).
import { PUZZLES } from './puzzles.js';

const DAY = 864e5;
const START = new Date(2026, 11, 4).getTime(); // local midnight, 4 Dec 2026: Daily #1
const TIER = ['warm', 'classic', 'boss'];

// The order: easy, middling, hard, and round again, each tier in the order the page teaches it. When a tier runs
// out, what's left follows; then the whole list starts over.
const ORDER = (() => {
  const by = TIER.map((tier) => PUZZLES.filter((p) => p.tier === tier));
  const out = [];
  for (let i = 0; out.length < PUZZLES.length; i++) {
    const p = by[i % 3][Math.floor(i / 3)];
    if (p) out.push(p);
    if (i > PUZZLES.length * 3) break;
  }
  return out;
})();

/**
 * "2026-12-04", in your own time zone (a day turns over at your midnight)
 * @param {number | Date} [at]
 */
export const dayKey = (at = Date.now()) => {
  const d = new Date(at);
  const two = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
};
const midnight = (at) => new Date(at).setHours(0, 0, 0, 0);

/** which daily it is today (or at any time): its number, its day, and its puzzle */
export const dailyAt = (at = Date.now()) => {
  // (rounded: a day with a clock change is 23 or 25 hours long)
  const n = Math.max(1, Math.round((midnight(at) - START) / DAY) + 1);
  return { n, key: dayKey(at), puzzle: ORDER[(n - 1) % ORDER.length] };
};
/** the puzzle a shared link names (?daily=12), whatever day it is now */
export const dailyNo = (n) => {
  const k = Math.floor(Number(n));
  return k >= 1 && k < 1e6 ? { n: k, puzzle: ORDER[(k - 1) % ORDER.length] } : null;
};

/**
 * Checking today's puzzle: what to keep. Done means it works (the first star); the stars you got that day are kept
 * with it, and only ever go up.
 * @param {Record<string, any>} progress @param {string} puzzleId @param {boolean[]} stars
 */
export function noteDaily(progress, puzzleId, stars, at = Date.now()) {
  const today = dailyAt(at);
  if (today.puzzle.id !== puzzleId || !stars?.[0]) return progress;
  const old = progress.dailies?.[today.key];
  const s = [0, 1, 2].map((k) => !!(old?.s?.[k] || stars[k]));
  if (old && s.every((x, k) => x === !!old.s?.[k])) return progress;
  return {
    ...progress,
    dailies: {
      ...(progress.dailies || {}),
      [today.key]: { n: today.n, id: puzzleId, s, at: old?.at || at },
    },
  };
}

/** the days you learned something: a lesson finished, or the daily done */
const daysOf = (lessons = [], progress = {}) =>
  new Set([
    ...lessons
      .filter((l) => !l.builtin && l.status === 'done' && l.createdAt)
      .map((l) => dayKey(l.createdAt)),
    ...Object.keys(progress.dailies || {}),
  ]);
/** days in a row, ending today or yesterday (so today's isn't lost until the day is over) */
export function streakOf(lessons, progress, at = Date.now()) {
  const days = daysOf(lessons, progress);
  let n = 0;
  const d = new Date(at);
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
/** this week, Monday to Sunday: [{ key, letter, done, today, ahead }] */
export function weekOf(lessons, progress, at = Date.now()) {
  const days = daysOf(lessons, progress);
  const d = new Date(midnight(at));
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const now = dayKey(at);
  return ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((letter) => {
    const key = dayKey(d);
    d.setDate(d.getDate() + 1);
    return { key, letter, done: days.has(key), today: key === now, ahead: key > now };
  });
}

const MARK = ['✓', '👾', '🚀'];
/** what you send a friend: three lines and a link that opens the same puzzle */
export function shareText({ n, puzzle }, stars = [], streak = 0) {
  const got = MARK.map((m, k) => (stars[k] ? m : '·')).join(' ');
  return `Bento Daily #${n}: ${puzzle.title}\n${got}${streak > 1 ? `   🔥 ${streak}` : ''}`;
}
export const shareUrl = (n) => `https://takeitapart.app/try/?daily=${n}`;

// "Remind me": a calendar event that repeats every day and links to today's puzzle. Bento has no account, no email
// and no notifications of its own, so the reminder lives in the person's own calendar, where they can change its time
// or delete it. 9 in the morning wherever they are (a time with no zone), starting tomorrow.
export const TODAY_URL = 'https://takeitapart.app/try/?daily=today';
const REMIND = {
  title: 'Bento: today’s puzzle',
  text: `One small coding puzzle, new every day. ${TODAY_URL}`,
};
const stamp = (d, h, m) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}T${String(h).padStart(2, '0')}${String(m).padStart(2, '0')}00`;
const tomorrow = (at) => {
  const d = new Date(at);
  d.setDate(d.getDate() + 1);
  return d;
};
/** an .ics file (Apple Calendar, Outlook and most others open it) @param {number} [at] */
export function reminderIcs(at = Date.now()) {
  const day = tomorrow(at);
  const esc = (s) => s.replace(/[\\;,]/g, (c) => `\\${c}`);
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Bento//Daily puzzle//EN',
    'BEGIN:VEVENT',
    'UID:daily-puzzle@takeitapart.app',
    `DTSTAMP:${new Date(at).toISOString().replace(/[-:]|\.\d+/g, '')}`,
    `DTSTART:${stamp(day, 9, 0)}`,
    'DURATION:PT5M',
    'RRULE:FREQ=DAILY',
    `SUMMARY:${esc(REMIND.title)}`,
    `DESCRIPTION:${esc(REMIND.text)}`,
    `URL:${TODAY_URL}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(REMIND.title)}`,
    'TRIGGER:PT0M',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
/** the same event as a Google Calendar link @param {number} [at] */
export function reminderGoogle(at = Date.now()) {
  const day = tomorrow(at);
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: REMIND.title,
    details: REMIND.text,
    dates: `${stamp(day, 9, 0)}/${stamp(day, 9, 5)}`,
    recur: 'RRULE:FREQ=DAILY',
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}
