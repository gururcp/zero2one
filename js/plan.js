// js/plan.js — adaptive Phase-1 plan generator (0 → 1 strict pull-up)
import { pickAssist, pickRow } from './exercises.js';

/* ---------- bodyweight → plan length multiplier ---------- */
function bodyweightMultiplier(sex, bwKg) {
  if (sex === 'female') {
    if (bwKg < 60)  return 1.00;
    if (bwKg < 75)  return 1.25;
    if (bwKg < 90)  return 1.50;
    return 1.75;
  }
  // male / unspecified — use the male bracket
  if (bwKg < 75)  return 1.00;
  if (bwKg < 90)  return 1.25;
  if (bwKg < 105) return 1.50;
  return 1.75;
}

function baselineShift(baseline) {
  // If user already has solid hang + can do a negative, start a bit further in.
  if (baseline.canNegative && baseline.hangSec >= 20) return 1; // skip 1 foundation week
  if (baseline.hangSec >= 30)                          return 1;
  return 0;
}

/* ---------- session templates per phase ---------- */
// Standard (3 days/wk) and Moderate (4 days/wk) share these structures.
// Aggressive (6–7 days/wk) uses sub-maximal mini-sessions (Grease the Groove).

function stdSession(num, exs) {
  return { n: num, dayLabel: `Day ${num}`, exercises: exs };
}

/* helper to build an exercise prescription */
function rx(id, opts) {
  return { id, ...opts };
}

/* ============================================================
   Phase templates  (focus + sessions for a single week)
   Each function returns an array of session objects.
   ============================================================ */

function phaseFoundation(eq) {
  const row = pickRow(eq);
  return {
    focus: 'Foundation: hang + scapular control',
    sessions: [
      stdSession(1, [
        rx('deadhang', { sets: 3, holdSec: 10, restSec: 60 }),
        rx('scappull', { sets: 3, reps: 6,  restSec: 60 }),
        rx(row,        { sets: 3, reps: 8,  restSec: 60 }),
        rx('hollow',   { sets: 3, holdSec: 20, restSec: 45 }),
      ]),
      stdSession(2, [
        rx('activehang',{ sets: 3, holdSec: 10, restSec: 60 }),
        rx('scappull',  { sets: 3, reps: 8,  restSec: 60 }),
        rx(row,         { sets: 3, reps: 10, restSec: 60 }),
        rx('deadbug',   { sets: 3, reps: 8,  restSec: 45 }),
      ]),
      stdSession(3, [
        rx('deadhang', { sets: 3, holdSec: 15, restSec: 60 }),
        rx('scappull', { sets: 3, reps: 8,  restSec: 60 }),
        rx(row,        { sets: 3, reps: 10, restSec: 60 }),
        rx('scappush', { sets: 3, reps: 8,  restSec: 45 }),
      ]),
    ],
  };
}

function phaseBuild(eq) {
  const row = pickRow(eq);
  const assist = pickAssist(eq);
  return {
    focus: 'Build the pull: negatives + iso holds',
    sessions: [
      stdSession(1, [
        rx('activehang',{ sets: 3, holdSec: 15, restSec: 60 }),
        rx('scappull',  { sets: 3, reps: 8, restSec: 60 }),
        rx('negative',  { sets: 3, reps: 3,  tempoSec: 5, restSec: 90, note: 'Lower in 5 s.' }),
        rx(row,         { sets: 3, reps: 10, restSec: 60 }),
      ]),
      stdSession(2, [
        rx('deadhang', { sets: 3, holdSec: 20, restSec: 60 }),
        rx('isotop',   { sets: 3, holdSec: 5,  restSec: 90, note: 'Jump up, hold chin over bar.' }),
        rx(assist,     { sets: 3, reps: 5,   restSec: 90 }),
        rx('hollow',   { sets: 3, holdSec: 25, restSec: 45 }),
      ]),
      stdSession(3, [
        rx('activehang',{ sets: 3, holdSec: 20, restSec: 60 }),
        rx('negative',  { sets: 3, reps: 3, tempoSec: 6, restSec: 90 }),
        rx(row,         { sets: 3, reps: 12, restSec: 60 }),
        rx('scappush',  { sets: 3, reps: 10, restSec: 45 }),
      ]),
    ],
  };
}

function phaseStrength(eq) {
  const row = pickRow(eq);
  const assist = pickAssist(eq);
  return {
    focus: 'Strength: assisted reps + heavier negatives',
    sessions: [
      stdSession(1, [
        rx(assist,     { sets: 4, reps: 5,  restSec: 90 }),
        rx('negative', { sets: 3, reps: 3, tempoSec: 7, restSec: 90 }),
        rx(row,        { sets: 3, reps: 12, restSec: 60 }),
        rx('hollow',   { sets: 3, holdSec: 30, restSec: 45 }),
      ]),
      stdSession(2, [
        rx('jumpneg',   { sets: 4, reps: 3, tempoSec: 6, restSec: 90 }),
        rx('isotop',    { sets: 4, holdSec: 7, restSec: 90 }),
        rx('activehang',{ sets: 3, holdSec: 25, restSec: 60 }),
        rx('deadbug',   { sets: 3, reps: 10, restSec: 45 }),
      ]),
      stdSession(3, [
        rx(assist,     { sets: 4, reps: 6,  restSec: 90, note: 'Use lighter band / less foot help if you can.' }),
        rx('negative', { sets: 3, reps: 3, tempoSec: 8, restSec: 90 }),
        rx(row,        { sets: 3, reps: 12, restSec: 60 }),
      ]),
    ],
  };
}

function phasePeak(eq) {
  const assist = pickAssist(eq);
  return {
    focus: 'Peak & test: low volume, fresh attempts',
    sessions: [
      stdSession(1, [
        rx('activehang',{ sets: 2, holdSec: 15, restSec: 60, note: 'Easy warm-up only.' }),
        rx('isotop',    { sets: 3, holdSec: 8, restSec: 120 }),
        rx('negative',  { sets: 3, reps: 2, tempoSec: 8, restSec: 120 }),
      ]),
      stdSession(2, [
        rx('activehang',{ sets: 2, holdSec: 10, restSec: 60 }),
        rx(assist,      { sets: 3, reps: 3, restSec: 120, note: 'Crisp reps, lightest assist possible.' }),
        rx('isotop',    { sets: 2, holdSec: 10, restSec: 120 }),
      ]),
      stdSession(3, [
        rx('activehang',{ sets: 1, holdSec: 10, restSec: 60, note: 'Warm-up.' }),
        rx('test',      { sets: 3, reps: 1, restSec: 180, note: 'Fresh, fully rested. Stop after a clean rep.' }),
      ]),
    ],
  };
}

/* ---------- moderate (4-day) = add a row + grip day to each phase ---------- */
function addAccessoryDay(week, eq) {
  const row = pickRow(eq);
  week.sessions.push(stdSession(week.sessions.length + 1, [
    rx(row,         { sets: 4, reps: 10, restSec: 60 }),
    rx('deadhang',  { sets: 3, holdSec: 20, restSec: 60, note: 'Grip work.' }),
    rx('scappull',  { sets: 3, reps: 10, restSec: 60 }),
    rx('hollow',    { sets: 3, holdSec: 25, restSec: 45 }),
  ]));
  return week;
}

/* ---------- aggressive (Grease the Groove) ---------- */
function ggtSession(num, exs) {
  return { n: num, dayLabel: `Day ${num}`, exercises: exs, mode: 'gtg' };
}
function phaseGTG(eq, baseline) {
  const row = pickRow(eq);
  const assist = pickAssist(eq);
  const subMaxHang = Math.max(5, Math.round((baseline.hangSec || 10) * 0.5));
  // 6 short days + 1 rest. Each "session" is meant to feel easy.
  const day = (n, exs) => ggtSession(n, exs);
  const easyHangAndScap = [
    rx('deadhang', { sets: 2, holdSec: subMaxHang, restSec: 60, note: 'Sub-maximal. Stop fresh.' }),
    rx('scappull', { sets: 2, reps: 5, restSec: 60, note: 'Half of what you could do.' }),
  ];
  const easyAssist = [
    rx(assist,    { sets: 2, reps: 3, restSec: 90, note: 'Never to failure — leave 2 reps in the tank.' }),
  ];
  const easyRow = [
    rx(row,       { sets: 2, reps: 6, restSec: 60 }),
  ];
  const restDay = { n: 7, dayLabel: 'Day 7 — REST', exercises: [], rest: true };
  return {
    focus: 'Daily practice (Grease the Groove) — sub-maximal every day',
    sessions: [
      day(1, [...easyHangAndScap, ...easyRow]),
      day(2, [...easyAssist]),
      day(3, [...easyHangAndScap]),
      day(4, [...easyAssist, ...easyRow]),
      day(5, [...easyHangAndScap]),
      day(6, [...easyAssist]),
      restDay,
    ],
  };
}

/* ============================================================
   Plan generator
   ============================================================ */
export function generatePlan(profileData) {
  const { sex, bodyweightKg, equipment, baseline, frequencyMode } = profileData;
  const mult = bodyweightMultiplier(sex, bodyweightKg);
  const baseWeeks = 8;
  let totalWeeks = Math.round(baseWeeks * mult) - baselineShift(baseline);
  totalWeeks = Math.max(6, Math.min(16, totalWeeks));

  // Phase distribution roughly: 25% foundation, 25% build, 30% strength, 20% peak/test
  const foundationEnd = Math.max(1, Math.round(totalWeeks * 0.25));
  const buildEnd      = foundationEnd + Math.max(1, Math.round(totalWeeks * 0.25));
  const strengthEnd   = buildEnd      + Math.max(1, Math.round(totalWeeks * 0.30));
  // remaining = peak

  const weeks = [];
  for (let w = 1; w <= totalWeeks; w++) {
    let template;
    if (frequencyMode === 'aggressive') {
      template = phaseGTG(equipment, baseline);
    } else {
      if      (w <= foundationEnd) template = phaseFoundation(equipment);
      else if (w <= buildEnd)      template = phaseBuild(equipment);
      else if (w <= strengthEnd)   template = phaseStrength(equipment);
      else                         template = phasePeak(equipment);
      if (frequencyMode === 'moderate') template = addAccessoryDay(structuredClone(template), equipment);
    }
    weeks.push({
      n: w,
      focus: template.focus,
      sessions: template.sessions,
      isTestWeek: (w === totalWeeks) || (w === Math.round(totalWeeks / 2)),
    });
  }

  return {
    createdAt: Date.now(),
    totalWeeks,
    daysPerWeek: frequencyMode === 'aggressive' ? 7
              : frequencyMode === 'moderate'   ? 4
              : 3,
    frequencyMode,
    weeks,
    cursor: { week: 1, session: 1 }, // next session to do
  };
}

/* ---------- helpers used by views ---------- */
export function getSession(planObj, weekN, sessionN) {
  const w = planObj.weeks.find(x => x.n === weekN);
  if (!w) return null;
  return w.sessions.find(s => s.n === sessionN) || null;
}

export function advanceCursor(planObj) {
  const w = planObj.weeks.find(x => x.n === planObj.cursor.week);
  if (!w) return planObj;
  const sessionsInWeek = w.sessions.length;
  if (planObj.cursor.session < sessionsInWeek) {
    planObj.cursor.session += 1;
  } else if (planObj.cursor.week < planObj.totalWeeks) {
    planObj.cursor.week += 1;
    planObj.cursor.session = 1;
  } else {
    planObj.completed = true;
  }
  return planObj;
}
