// js/gamify.js — pure functions for XP, level, streak, milestones, and the 10-rung ladder.
import { storage } from './storage.js';

/* ---------- XP & level (visual only for now) ---------- */
export const XP_PER_SESSION   = 50;
export const XP_PER_TEST_SET  = 30;
export const XP_PER_LEVEL     = 200;
export const LEVEL_NAMES = [
  'Recruit', 'Hanger', 'Scapular Apprentice', 'Iron Grip',
  'Negative Master', 'Half-Repper', 'Pull Initiate', 'Bar Climber',
  'One-Rep Hero',
];

export function totalXp() {
  const logs = storage.get('logs', []);
  let xp = 0;
  for (const l of logs) {
    if (l.type === 'session') xp += XP_PER_SESSION;
    if (l.type === 'test')    xp += XP_PER_TEST_SET;
    if (l.bonus)              xp += l.bonus;
  }
  return xp;
}

export function levelInfo() {
  const xp = totalXp();
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const into  = xp % XP_PER_LEVEL;
  const pct   = Math.round((into / XP_PER_LEVEL) * 100);
  const name  = LEVEL_NAMES[Math.min(level - 1, LEVEL_NAMES.length - 1)];
  return { xp, level, into, pct, name, toNext: XP_PER_LEVEL - into };
}

/* ---------- streak (consecutive days with a logged session) ---------- */
function dayKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}
export function streakDays() {
  const logs = storage.get('logs', []);
  if (!logs.length) return 0;
  const days = new Set(logs.filter(l => l.type === 'session' || l.type === 'test').map(l => dayKey(l.at)));
  let count = 0;
  let cursor = new Date();
  // count back from today (or yesterday if no log today yet)
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (days.has(dayKey(cursor))) {
    count++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return count;
}

/* ---------- milestones (badges) ----------
   Each milestone is auto-derived from logs.  Library on the Progress page.
*/
export const MILESTONES = [
  { id: 'firstSession', icon: '🎯', label: 'First session', test: (l) => l.some(x => x.type === 'session') },
  { id: 'hang20',       icon: '⏱',  label: 'Hang 20 s',     test: (l) => l.some(x => x.bestHangSec >= 20) },
  { id: 'hang30',       icon: '⏳', label: 'Hang 30 s',     test: (l) => l.some(x => x.bestHangSec >= 30) },
  { id: 'firstNeg',     icon: '🔻', label: 'Slow negative',  test: (l) => l.some(x => x.canNegative) },
  { id: 'streak3',      icon: '🔥', label: '3-day streak',  test: () => streakDays() >= 3 },
  { id: 'streak7',      icon: '🌶', label: '7-day streak',  test: () => streakDays() >= 7 },
  { id: 'firstPull',    icon: '🏆', label: 'First pull-up', test: (l) => l.some(x => x.firstPullUp) },
];

export function earnedMilestones() {
  const logs = storage.get('logs', []);
  return MILESTONES.map(m => ({ ...m, earned: !!m.test(logs) }));
}

/* ---------- the 10-rung Phase-1 ladder ----------
   We derive the user's current rung from where the plan cursor is.
   Mapping (rough, matches phase distribution in js/plan.js):
     Foundation phase → rungs 1..3
     Build phase      → rungs 4..6
     Strength phase   → rungs 7..8
     Peak phase       → rungs 9..10
*/
export const RUNGS = [
  { n: 1,  title: 'Dead hang',                 sub: 'Build grip + decompress' },
  { n: 2,  title: 'Active / scap hang',        sub: 'Engage shoulders' },
  { n: 3,  title: 'Inverted / ring rows',      sub: 'Horizontal pulling base' },
  { n: 4,  title: 'Scapular pull-ups',         sub: 'Initiate the pull' },
  { n: 5,  title: 'Iso top hold',              sub: 'Chin over bar, control' },
  { n: 6,  title: 'Slow negatives',            sub: '5–8 s eccentrics' },
  { n: 7,  title: 'Assisted pull-up',          sub: 'Band / ring / chair' },
  { n: 8,  title: 'Jumping + negative',        sub: 'Explosive top, slow lower' },
  { n: 9,  title: 'Fresh attempts',            sub: 'Peak, low volume, rested' },
  { n: 10, title: 'First strict pull-up',      sub: 'Dead hang → chin over bar' },
];

export function currentRung(planObj) {
  if (!planObj) return 1;
  const { totalWeeks, cursor } = planObj;
  if (planObj.completed) return 10;
  // map cursor.week (1..totalWeeks) onto rungs 1..10
  const ratio = (cursor.week - 1) / Math.max(1, totalWeeks - 1);
  const rung = Math.min(10, Math.max(1, 1 + Math.round(ratio * 9)));
  return rung;
}
