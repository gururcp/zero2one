// js/views/onboarding.js — 7-step wizard, generates the adaptive plan.
import { profile, plan } from '../storage.js';
import { generatePlan }  from '../plan.js';

const TOTAL_STEPS = 7;

/* default in-memory wizard state — pre-fill from existing profile if any */
function initialState() {
  const existing = profile.get();
  return existing ? { ...existing, step: 1 } : {
    step: 1,
    sex: '',
    age: '',
    bodyweightKg: '',
    heightCm: '',
    equipment: { bar: true, rings: false, bands: false },
    baseline: { hangSec: 0, canNegative: false },
    health: { issues: false, notes: '' },
    frequencyMode: 'standard',
    agreedAggressive: false,
  };
}

let state;  // wizard scratchpad

export function renderOnboarding(root) {
  state = initialState();
  draw(root);
}

function draw(root) {
  root.innerHTML = `
    <section class="card">
      <div class="wizard-progress" aria-hidden="true">
        ${Array.from({length: TOTAL_STEPS}, (_, i) =>
          `<span class="${i < state.step ? 'done' : ''}"></span>`).join('')}
      </div>
      <div class="wizard-step-label">Step ${state.step} of ${TOTAL_STEPS}</div>
      ${stepView()}
      <div class="wizard-nav">
        ${state.step > 1 ? `<button class="btn ghost" id="backBtn">Back</button>` : ''}
        <button class="btn" id="nextBtn">${state.step === TOTAL_STEPS ? 'Create my plan' : 'Continue'}</button>
      </div>
    </section>
  `;
  bind(root);
}

/* ---------- step renderers ---------- */
function stepView() {
  switch (state.step) {
    case 1: return stepIntro();
    case 2: return stepAboutYou();
    case 3: return stepEquipment();
    case 4: return stepBaseline();
    case 5: return stepHealth();
    case 6: return stepFrequency();
    case 7: return stepReview();
  }
}

function stepIntro() {
  return `
    <h1>Let's build your plan</h1>
    <p>Seven quick steps. About a minute. Everything stays on this device.</p>
    <p class="muted">You'll get an 8-week (adaptive) progression — longer if you need more time, shorter if you progress fast.</p>
  `;
}

function stepAboutYou() {
  return `
    <h2>About you</h2>
    <p class="muted">Used only to scale your plan length and starting volume.</p>

    <label class="label">Sex</label>
    <div class="option-group" data-group="sex">
      ${opt('sex','male','Male')}
      ${opt('sex','female','Female')}
      ${opt('sex','unspecified','Prefer not to say')}
    </div>

    <label class="label" for="age">Age</label>
    <input id="age" class="input" type="number" min="12" max="100" inputmode="numeric" value="${state.age}" placeholder="e.g. 28">

    <label class="label" for="bw">Bodyweight (kg)</label>
    <input id="bw" class="input" type="number" min="30" max="250" step="0.1" inputmode="decimal" value="${state.bodyweightKg}" placeholder="e.g. 72">
    <div class="help">Heavier bodyweights get a longer ramp — this is normal and expected.</div>

    <label class="label" for="ht">Height (cm) — optional</label>
    <input id="ht" class="input" type="number" min="100" max="230" inputmode="numeric" value="${state.heightCm}" placeholder="optional">
  `;
}

function stepEquipment() {
  const e = state.equipment;
  return `
    <h2>Your equipment</h2>
    <p class="muted">A pull-up bar is required. Tell us what else you have so we can pick the best assistance.</p>

    <div class="option-group">
      <label class="option ${e.bar ? 'selected' : ''}">
        <input type="checkbox" id="eqBar" ${e.bar ? 'checked' : ''} disabled>
        <div><div class="opt-title">Pull-up bar &mdash; required</div>
        <div class="opt-desc">Doorway or wall-mounted, both work.</div></div>
      </label>
      <label class="option ${e.rings ? 'selected' : ''}">
        <input type="checkbox" id="eqRings" ${e.rings ? 'checked' : ''}>
        <div><div class="opt-title">Gymnastic rings</div>
        <div class="opt-desc">Wrist-friendly and great for ring rows + foot-assisted pull-ups.</div></div>
      </label>
      <label class="option ${e.bands ? 'selected' : ''}">
        <input type="checkbox" id="eqBands" ${e.bands ? 'checked' : ''}>
        <div><div class="opt-title">Resistance band(s)</div>
        <div class="opt-desc">The fastest assistance method. A medium band is ideal to start.</div></div>
      </label>
    </div>

    ${(!e.rings && !e.bands) ? `<div class="callout info">No rings or bands? No problem &mdash; your plan will use chair-assisted variations.</div>` : ''}
  `;
}

function stepBaseline() {
  return `
    <h2>Where you are today</h2>
    <p class="muted">Be honest &mdash; this just sets your starting rung.</p>

    <label class="label">How long can you hang from a bar right now?</label>
    <div class="option-group" data-group="hangSec">
      ${optR('hangSec', 0,  "I haven't tried / can't hang yet")}
      ${optR('hangSec', 10, 'Up to 10 seconds')}
      ${optR('hangSec', 20, '10&ndash;20 seconds')}
      ${optR('hangSec', 30, '20&ndash;30 seconds')}
      ${optR('hangSec', 45, '30 seconds or more')}
    </div>

    <label class="label" style="margin-top:1rem">Can you do a slow (5-second) negative pull-up?</label>
    <div class="option-group" data-group="canNegative">
      ${optR('canNegative', 'false', 'No / not yet')}
      ${optR('canNegative', 'true',  'Yes, with control')}
    </div>
  `;
}

function stepHealth() {
  return `
    <h2>Health check</h2>
    <p class="muted">Any current pain or known issue in shoulders, elbows, wrists, neck, or back?</p>

    <div class="option-group" data-group="issues">
      ${optR('issues', 'false', 'No, I feel fine')}
      ${optR('issues', 'true',  'Yes &mdash; I have something going on')}
    </div>

    ${state.health.issues ? `
      <div class="callout warn" style="margin-top:.75rem">
        <strong>Please talk to a qualified professional before starting.</strong>
        Your plan will still load, but you take full responsibility for adapting or pausing it.
      </div>
      <label class="label" for="notes">Notes (optional, stays on this device)</label>
      <textarea id="notes" class="input" rows="3" placeholder="e.g. left shoulder pinch when overhead">${state.health.notes || ''}</textarea>
    ` : ''}
  `;
}

function stepFrequency() {
  return `
    <h2>How often do you want to train?</h2>
    <p class="muted">You can change this any time in Settings.</p>

    <div class="option-group" data-group="frequencyMode">
      ${optR('frequencyMode', 'standard',   'Standard &mdash; 3 days/week',
        'Recommended for most beginners. Moderate&ndash;high intensity, full recovery between sessions.')}
      ${optR('frequencyMode', 'moderate',   'Moderate &mdash; 4 days/week',
        'Adds one accessory day. Good if recovery is going well.')}
      ${optR('frequencyMode', 'aggressive', 'Aggressive &mdash; 6&ndash;7 days/week (Grease the Groove)',
        'Daily SUB-MAXIMAL practice (~50% effort, never to failure). Best if you already strength-train.')}
    </div>

    ${state.frequencyMode === 'aggressive' ? `
      <div class="callout warn" style="margin-top:.75rem">
        <strong>Heads-up on Aggressive mode.</strong>
        Every session must feel <em>easy</em>. Stop with 2 reps in the tank. Take the scheduled rest day. If your logged RPE ever exceeds 7, the app will suggest switching back to Standard.
      </div>
      <label class="option" style="margin-top:.5rem">
        <input type="checkbox" id="agreeAgg" ${state.agreedAggressive ? 'checked' : ''}>
        <div class="opt-title">I understand and agree to keep every session sub-maximal.</div>
      </label>
    ` : ''}
  `;
}

function stepReview() {
  const e = state.equipment;
  const eqTxt = [
    'Pull-up bar',
    e.rings ? 'rings' : null,
    e.bands ? 'resistance band(s)' : null,
  ].filter(Boolean).join(', ');
  const freqLabel = {
    standard:   'Standard (3 days/week)',
    moderate:   'Moderate (4 days/week)',
    aggressive: 'Aggressive &mdash; Grease the Groove (6&ndash;7 days/week)',
  }[state.frequencyMode];

  return `
    <h2>Review</h2>
    <ul class="muted" style="padding-left:1.1rem">
      <li><strong>${state.sex || '—'}</strong>, age ${state.age || '—'}, ${state.bodyweightKg || '—'} kg</li>
      <li>Equipment: ${eqTxt}</li>
      <li>Current hang: ${state.baseline.hangSec}s &middot; Can do negative: ${state.baseline.canNegative ? 'yes' : 'no'}</li>
      <li>Frequency: ${freqLabel}</li>
      ${state.health.issues ? `<li><span class="pill warn">Health flag noted</span></li>` : ''}
    </ul>
    <p>Tap <strong>Create my plan</strong> to generate your adaptive 8-week (or longer) progression.</p>
  `;
}

/* ---------- small helpers ---------- */
function opt(name, value, label) {
  const checked = state[name] === value;
  return `
    <label class="option ${checked ? 'selected' : ''}">
      <input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}>
      <div class="opt-title">${label}</div>
    </label>`;
}
function optR(name, value, label, desc) {
  const cur = currentRadioValue(name);
  const checked = String(cur) === String(value);
  return `
    <label class="option ${checked ? 'selected' : ''}">
      <input type="radio" name="${name}" value="${value}" ${checked ? 'checked' : ''}>
      <div>
        <div class="opt-title">${label}</div>
        ${desc ? `<div class="opt-desc">${desc}</div>` : ''}
      </div>
    </label>`;
}
function currentRadioValue(name) {
  if (name === 'hangSec')       return state.baseline.hangSec;
  if (name === 'canNegative')   return state.baseline.canNegative;
  if (name === 'issues')        return state.health.issues;
  if (name === 'frequencyMode') return state.frequencyMode;
  return state[name];
}

/* ---------- event wiring ---------- */
function bind(root) {
  root.querySelectorAll('input[name="sex"]').forEach(r => {
    r.addEventListener('change', () => { state.sex = r.value; });
  });
  root.querySelectorAll('input[type="radio"]').forEach(r => {
    if (r.name === 'sex') return;
    r.addEventListener('change', () => {
      const n = r.name, v = r.value;
      if      (n === 'hangSec')        state.baseline.hangSec = parseInt(v, 10);
      else if (n === 'canNegative')    state.baseline.canNegative = (v === 'true');
      else if (n === 'issues')         { state.health.issues = (v === 'true'); draw(root); }
      else if (n === 'frequencyMode')  { state.frequencyMode = v; draw(root); }
    });
  });

  on(root, '#age',   v => state.age = v);
  on(root, '#bw',    v => state.bodyweightKg = v);
  on(root, '#ht',    v => state.heightCm = v);
  on(root, '#notes', v => state.health.notes = v);

  on(root, '#eqRings', v => { state.equipment.rings = !!v; }, 'checkbox');
  on(root, '#eqBands', v => { state.equipment.bands = !!v; }, 'checkbox');
  on(root, '#agreeAgg',v => { state.agreedAggressive = !!v; }, 'checkbox');

  root.querySelector('#backBtn')?.addEventListener('click', () => { state.step--; draw(root); });
  root.querySelector('#nextBtn')?.addEventListener('click', () => {
    const err = validate();
    if (err) { alert(err); return; }
    if (state.step < TOTAL_STEPS) { state.step++; draw(root); return; }
    finish();
  });
}
function on(root, sel, cb, kind = 'text') {
  const el = root.querySelector(sel);
  if (!el) return;
  if (kind === 'checkbox') el.addEventListener('change', () => cb(el.checked));
  else                     el.addEventListener('input',  () => cb(el.value));
}

function validate() {
  switch (state.step) {
    case 2:
      if (!state.sex)          return 'Please pick an option for sex.';
      if (!state.age)          return 'Please enter your age.';
      if (!state.bodyweightKg) return 'Please enter your bodyweight in kg.';
      break;
    case 4:
      if (state.baseline.hangSec === undefined || state.baseline.hangSec === null)
        return 'Please pick your current hang time.';
      break;
    case 6:
      if (state.frequencyMode === 'aggressive' && !state.agreedAggressive)
        return "Please confirm you'll keep Aggressive sessions sub-maximal.";
      break;
  }
  return null;
}

function finish() {
  const profileData = {
    sex: state.sex,
    age: Number(state.age) || null,
    bodyweightKg: Number(state.bodyweightKg) || 70,
    heightCm: Number(state.heightCm) || null,
    equipment: { ...state.equipment },
    baseline: { ...state.baseline },
    health: { ...state.health },
    frequencyMode: state.frequencyMode,
    createdAt: Date.now(),
  };
  profile.set(profileData);
  plan.set(generatePlan(profileData));
  location.hash = '#/home';
}
