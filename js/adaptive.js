// js/adaptive.js — adjusts the plan based on logged RPE, reps and trends.
//
// Fires once at the end of every session. It can:
//   - extra_advance     skip ahead one session  (two easy sessions in a row)
//   - repeat_week       redo the just-finished week (too hard / too many skips)
//   - deload            halve next week's first session (3-week plateau)
//   - aggressive_warn   suggest switching out of Grease-the-Groove (chronic RPE > 7)
//
// The adjustment is stored under `z2p:adjustment` and surfaced on Home until
// the user dismisses it.

import { plan as planStore, logs as logStore, storage } from './storage.js';
import { advanceCursor } from './plan.js';

const ADJUSTMENT_KEY = 'adjustment';

/* ============================================================
   Public API
   ============================================================ */

export function evaluateAndApply() {
  const p = planStore.get();
  if (!p) return null;

  const sessions = logStore.all().filter(l => l.type === 'session' && !l.skippedFully);
  if (sessions.length === 0) return null;

  // The session we just finished is the last one in the log.
  const just = sessions[sessions.length - 1];

  // Did completing it move us to a fresh week?
  const wasWeekEnd = (just.week !== p.cursor.week) || !!p.completed;

  // 1) Hard-and-fast aggressive-mode warning (every session)
  if (p.frequencyMode === 'aggressive') {
    const last5 = sessions.slice(-5);
    if (last5.length >= 5) {
      const avg = avgRpe(last5);
      if (avg > 7) {
        return setAdjustment({
          kind: 'aggressive_warn',
          title: 'Daily volume is grinding you down',
          body: `Your last 5 sessions averaged RPE ${avg.toFixed(1)}. Grease-the-Groove should feel easy. Consider switching to <strong>Standard (3 days/wk)</strong>.`,
          cta:  { label: 'Open settings', href: '#/settings' },
        });
      }
    }
  }

  // 2) Extra advance — last two sessions were easy AND completed
  const last2 = sessions.slice(-2);
  if (last2.length === 2 && last2.every(isEasyAndComplete)) {
    if (advanceCursor(p) && !p.completed) {
      planStore.set(p);
      return setAdjustment({
        kind: 'extra_advance',
        title: 'You\'re ahead of schedule',
        body:  'Two crisp sessions in a row — skipping you forward one slot.',
        cta:   { label: 'See what\'s next', href: '#/home' },
      });
    }
  }

  // 3) Week-boundary checks: repeat-week and deload
  if (wasWeekEnd) {
    const weekSessions = sessions.filter(s => s.week === just.week);
    const wkRpe = avgRpe(weekSessions);
    const wkSkip = skipRate(weekSessions);

    // 3a) Repeat the week if too brutal
    if (wkRpe >= 8 || wkSkip > 0.30) {
      rewindToWeek(p, just.week);
      planStore.set(p);
      return setAdjustment({
        kind: 'repeat_week',
        title: `Week ${just.week} was too much — repeating it`,
        body:  wkRpe >= 8
          ? `Average effort was RPE ${wkRpe.toFixed(1)}. We\'ll redo the week so the next jump lands cleanly.`
          : `You skipped ${Math.round(wkSkip*100)}% of sets. Repeating to build the base.`,
        cta:   { label: 'See updated plan', href: '#/plan' },
      });
    }

    // 3b) Deload after a 3-week plateau (only check on completed weeks 3+)
    if (just.week >= 3 && !p.completed) {
      const hangs = [just.week - 2, just.week - 1, just.week].map(w => weekMaxHang(sessions, w));
      const reps  = [just.week - 2, just.week - 1, just.week].map(w => weekTotalReps(sessions, w));
      const hangRange = Math.max(...hangs) - Math.min(...hangs);
      const repsRange = Math.max(...reps)  - Math.min(...reps);
      const nextWeekN = p.cursor.week;
      const nextWeek  = p.weeks.find(x => x.n === nextWeekN);

      if (hangRange < 3 && repsRange < 2 && nextWeek && !nextWeek.deloaded) {
        deloadFirstSession(nextWeek);
        planStore.set(p);
        return setAdjustment({
          kind: 'deload',
          title: 'Three flat weeks — taking a deload',
          body:  'No measurable gain in 3 weeks. Next session is cut in half. Eat, sleep, then come back fresh.',
          cta:   { label: 'See updated plan', href: '#/plan' },
        });
      }
    }
  }

  return null;
}

export function currentAdjustment() {
  const a = storage.get(ADJUSTMENT_KEY, null);
  if (!a || a.dismissed) return null;
  return a;
}

export function dismissAdjustment() {
  const a = storage.get(ADJUSTMENT_KEY, null);
  if (!a) return;
  a.dismissed = true;
  storage.set(ADJUSTMENT_KEY, a);
}

/* ============================================================
   Internals
   ============================================================ */

function setAdjustment(obj) {
  const a = { id: Date.now(), at: Date.now(), dismissed: false, ...obj };
  storage.set(ADJUSTMENT_KEY, a);
  return a;
}

function isEasyAndComplete(s) {
  const sets = s.completedSets || [];
  if (sets.length === 0) return false;
  const skips = sets.filter(c => c.skipped).length;
  if (skips > 0) return false;
  const rpes = sets.map(c => c.rpe).filter(v => typeof v === 'number');
  if (rpes.length === 0) return false; // can't judge holds-only sessions
  const avg = rpes.reduce((a, b) => a + b, 0) / rpes.length;
  return avg <= 4;
}

function avgRpe(sessions) {
  const all = sessions.flatMap(s => (s.completedSets || []).map(c => c.rpe))
                      .filter(v => typeof v === 'number');
  if (all.length === 0) return 0;
  return all.reduce((a, b) => a + b, 0) / all.length;
}

function skipRate(sessions) {
  let total = 0, skipped = 0;
  for (const s of sessions) {
    for (const c of (s.completedSets || [])) {
      total += 1;
      if (c.skipped) skipped += 1;
    }
  }
  return total === 0 ? 0 : skipped / total;
}

function weekMaxHang(sessions, weekN) {
  const list = sessions.filter(s => s.week === weekN);
  if (list.length === 0) return 0;
  return Math.max(0, ...list.map(s => s.bestHangSec || 0));
}

function weekTotalReps(sessions, weekN) {
  const list = sessions.filter(s => s.week === weekN);
  let total = 0;
  for (const s of list) {
    for (const c of (s.completedSets || [])) {
      if (typeof c.reps === 'number' && !c.skipped) total += c.reps;
    }
  }
  return total;
}

function rewindToWeek(p, weekN) {
  p.cursor.week = weekN;
  p.cursor.session = 1;
  p.completed = false;
}

function deloadFirstSession(week) {
  const s = week.sessions.find(x => !x.rest);
  if (!s) return;
  for (const ex of s.exercises) {
    ex.sets = Math.max(2, Math.floor(ex.sets / 2));
    if (ex.holdSec) ex.holdSec = Math.max(5, Math.round(ex.holdSec * 0.7));
    if (ex.reps)    ex.reps    = Math.max(2, Math.round(ex.reps    * 0.7));
    ex.note = (ex.note ? ex.note + ' · ' : '') + 'Deload: light & crisp.';
  }
  week.deloaded = true;
}
