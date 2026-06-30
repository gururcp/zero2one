// js/exerciseSvg.js — animated stick-figure SVGs for every exercise.
// Each export returns a self-contained SVG string with SMIL animations.
// All strokes use currentColor so the figure inherits the parent text color.

const W = 220, H = 160;
const pts = (...a) => a.map(p => `${p[0]},${p[1]}`).join(' ');
const midSh = p => [(p.LSh[0] + p.RSh[0]) / 2, (p.LSh[1] + p.RSh[1]) / 2];

const CSS = `
.stroke{stroke:currentColor;fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.soft{stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round;opacity:.32}
.accent{stroke:#34d399;fill:none;stroke-width:2.4;stroke-linecap:round}
.violet{stroke:#a78bfa;fill:none;stroke-width:2.4;stroke-linecap:round}
.lbl{fill:currentColor;opacity:.42;font:600 8px ui-sans-serif,system-ui;letter-spacing:.18em;text-transform:uppercase}
`;

function svgDoc(scene, figure, label, accents = '') {
  return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${label}">
<style>${CSS}</style>
${scene}
${accents}
${figure}
<text x="${W / 2}" y="${H - 6}" text-anchor="middle" class="lbl">${label}</text>
</svg>`;
}

/* ============================================================
   Animation helpers
   ============================================================ */

function animateFig(poses, dur = 3, { loop = true, ease = true } = {}) {
  const cycle = loop ? [...poses, poses[0]] : poses;
  const n = cycle.length;
  const keyTimes = cycle.map((_, i) => +(i / (n - 1)).toFixed(3)).join(';');
  const splines  = cycle.slice(1).map(() => '.4 0 .2 1').join(';');
  const calc     = ease ? `calcMode="spline" keySplines="${splines}"` : '';
  const anim = (attr, vals) =>
    `<animate attributeName="${attr}" dur="${dur}s" repeatCount="indefinite" values="${vals}" keyTimes="${keyTimes}" ${calc}/>`;

  const p0 = poses[0];
  return `
<circle class="stroke" cx="${p0.head[0]}" cy="${p0.head[1]}" r="7.5">
${anim('cx', cycle.map(p => p.head[0]).join(';'))}
${anim('cy', cycle.map(p => p.head[1]).join(';'))}
</circle>
<polyline class="stroke" points="${pts(p0.LWr, p0.LEl, p0.LSh)}">${anim('points', cycle.map(p => pts(p.LWr, p.LEl, p.LSh)).join(';'))}</polyline>
<polyline class="stroke" points="${pts(p0.RWr, p0.REl, p0.RSh)}">${anim('points', cycle.map(p => pts(p.RWr, p.REl, p.RSh)).join(';'))}</polyline>
<polyline class="stroke" points="${pts(p0.LSh, p0.RSh)}">${anim('points', cycle.map(p => pts(p.LSh, p.RSh)).join(';'))}</polyline>
<polyline class="stroke" points="${pts(midSh(p0), p0.Hip)}">${anim('points', cycle.map(p => pts(midSh(p), p.Hip)).join(';'))}</polyline>
<polyline class="stroke" points="${pts(p0.Hip, p0.LFt)}">${anim('points', cycle.map(p => pts(p.Hip, p.LFt)).join(';'))}</polyline>
<polyline class="stroke" points="${pts(p0.Hip, p0.RFt)}">${anim('points', cycle.map(p => pts(p.Hip, p.RFt)).join(';'))}</polyline>
`;
}

function staticFig(p) {
  return `
<circle class="stroke" cx="${p.head[0]}" cy="${p.head[1]}" r="7.5"/>
<polyline class="stroke" points="${pts(p.LWr, p.LEl, p.LSh)}"/>
<polyline class="stroke" points="${pts(p.RWr, p.REl, p.RSh)}"/>
<polyline class="stroke" points="${pts(p.LSh, p.RSh)}"/>
<polyline class="stroke" points="${pts(midSh(p), p.Hip)}"/>
<polyline class="stroke" points="${pts(p.Hip, p.LFt)}"/>
<polyline class="stroke" points="${pts(p.Hip, p.RFt)}"/>
`;
}

function withSway(inner, range = 3, dur = 4.2) {
  return `<g>
  <animateTransform attributeName="transform" type="translate"
    values="0,0;${range},0;0,0;-${range},0;0,0"
    keyTimes="0;0.25;0.5;0.75;1" dur="${dur}s" repeatCount="indefinite"/>
  ${inner}
</g>`;
}

/* ============================================================
   Scenes
   ============================================================ */

const BAR        = `<line class="stroke" x1="14" y1="22" x2="206" y2="22"/>`;
const BAR_GROUND = BAR + `<line class="soft" x1="14" y1="148" x2="206" y2="148"/>`;
const RINGS_HIGH = BAR + `
<line class="soft" x1="92" y1="22" x2="92" y2="50"/>
<line class="soft" x1="128" y1="22" x2="128" y2="50"/>
<circle class="stroke" cx="92" cy="55" r="6"/>
<circle class="stroke" cx="128" cy="55" r="6"/>`;
const RINGS_LOW  = BAR + `
<line class="soft" x1="120" y1="22" x2="120" y2="72"/>
<line class="soft" x1="160" y1="22" x2="160" y2="72"/>
<circle class="stroke" cx="120" cy="78" r="6"/>
<circle class="stroke" cx="160" cy="78" r="6"/>
<line class="soft" x1="14" y1="148" x2="206" y2="148"/>`;
const LOWBAR     = `<line class="stroke" x1="14" y1="82" x2="206" y2="82"/>
<line class="soft" x1="14" y1="148" x2="206" y2="148"/>`;
const RINGS_ROW  = BAR + `
<line class="soft" x1="148" y1="22" x2="148" y2="80"/>
<line class="soft" x1="162" y1="22" x2="162" y2="80"/>
<circle class="stroke" cx="148" cy="84" r="5"/>
<circle class="stroke" cx="162" cy="84" r="5"/>
<line class="soft" x1="14" y1="148" x2="206" y2="148"/>`;
const CHAIR      = BAR + `
<line class="soft" x1="14" y1="148" x2="206" y2="148"/>
<rect class="stroke" x="64" y="112" width="44" height="36" rx="2"/>
<line class="stroke" x1="68" y1="112" x2="68" y2="88"/>`;
const FLOOR      = `<line class="soft" x1="14" y1="120" x2="206" y2="120"/>`;
const FLOOR_LOW  = `<line class="soft" x1="14" y1="138" x2="206" y2="138"/>`;

/* ============================================================
   Pose generators
   ============================================================ */

// Hanging from a horizontal bar. Wrists pinned at the bar.
function hangPose(bodyY, xOff = 0) {
  const wY = 24;
  const headY  = bodyY - 14;
  const hipY   = bodyY + 44;
  const elbowOut = Math.max(0, 78 - bodyY) * 0.55;
  return {
    head: [110 + xOff, headY],
    LWr:  [95, wY],
    LEl:  [95  - elbowOut + xOff * 0.5, (wY + bodyY) / 2],
    LSh:  [99  + xOff, bodyY],
    RWr:  [125, wY],
    REl:  [125 + elbowOut + xOff * 0.5, (wY + bodyY) / 2],
    RSh:  [121 + xOff, bodyY],
    Hip:  [110 + xOff, hipY],
    LFt:  [103 + xOff, hipY + 34],
    RFt:  [117 + xOff, hipY + 34],
  };
}

// Hanging from rings (wrists at the rings)
function ringHangPose(bodyY, xOff = 0) {
  const wY = 55;
  const headY = bodyY - 14;
  const hipY  = bodyY + 44;
  const elbowOut = Math.max(0, 92 - bodyY) * 0.5;
  return {
    head: [110 + xOff, headY],
    LWr: [92, wY],  LEl: [92  - elbowOut, (wY + bodyY) / 2], LSh: [100 + xOff, bodyY],
    RWr: [128, wY], REl: [128 + elbowOut, (wY + bodyY) / 2], RSh: [120 + xOff, bodyY],
    Hip: [110 + xOff, hipY],
    LFt: [103 + xOff, hipY + 34], RFt: [117 + xOff, hipY + 34],
  };
}

// Standing at the bar with feet on ground (start of jumping pull-up).
function jumpStartPose() {
  return {
    head: [110, 78],
    LWr: [95, 24],  LEl: [95, 50],  LSh: [99, 90],
    RWr: [125, 24], REl: [125, 50], RSh: [121, 90],
    Hip: [110, 116],
    LFt: [103, 148], RFt: [117, 148],
  };
}

// Inverted row pose under a low bar/rings. Feet pinned at floor.
function rowPose(shY, scene = 'bar') {
  const wY = 84;
  const wristL = scene === 'rings' ? 148 : 150;
  const wristR = scene === 'rings' ? 162 : 162;
  const shX = 156;
  const hipX = (shX + 40) / 2 + 6;
  const hipY = (shY + 148) / 2 - 12;
  return {
    head: [shX + 10, shY - 8],
    LWr: [wristL, wY], LEl: [wristL - 2, (wY + shY) / 2], LSh: [shX, shY + 3],
    RWr: [wristR, wY], REl: [wristR + 2, (wY + shY) / 2], RSh: [shX, shY - 3],
    Hip: [hipX, hipY],
    LFt: [38, 148], RFt: [46, 148],
  };
}

// Plank pose (hands and feet on floor). Shoulders Y varies.
function plankPose(shY) {
  return {
    head: [54, shY - 8],
    LSh:  [66, shY + 3], RSh: [66, shY - 3],
    LEl:  [66, 100],     LWr: [66, 120],
    REl:  [66, 100],     RWr: [66, 120],
    Hip:  [124, shY + 6],
    LFt:  [186, 138], RFt: [186, 142],
  };
}

// Hollow hold pose — supine with limbs lifted. offset adds breath motion.
function hollowPose(offset = 0) {
  return {
    head: [70,  100 - offset],
    LSh:  [82,  108 - offset * 0.4], RSh: [82, 112 - offset * 0.4],
    LEl:  [54,  92  - offset],       LWr: [32, 76 - offset * 1.2],
    REl:  [54,  96  - offset],       RWr: [32, 80 - offset * 1.2],
    Hip:  [118, 116],
    LFt:  [180, 78 - offset], RFt: [180, 84 - offset],
  };
}

// Dead-bug pose — supine side view, head on the left.
// 'C' centre = all four limbs tucked up (start).
// 'L' = left arm reaches overhead (further left), right leg extends along the floor (further right).
// 'R' = mirror.
function deadbugPose(side) {
  const spineY = 112;
  const base = {
    head: [56, spineY - 2],
    LSh:  [78, spineY - 3], RSh: [78, spineY + 3],
    Hip:  [138, spineY + 1],
  };
  // Tucked = limb points straight up from shoulder/hip
  const armTuckL = { LEl: [76, 92],  LWr: [74, 72]  };
  const armTuckR = { REl: [80, 92],  RWr: [82, 72]  };
  const legTuckL = { LFt: [134, 60] };
  const legTuckR = { RFt: [142, 60] };
  // Extended overhead arm = wrist out past head along floor
  const armOutL  = { LEl: [52, 100], LWr: [22, 110] };
  const armOutR  = { REl: [52, 104], RWr: [22, 114] };
  // Extended leg = foot along floor past the body
  const legOutL  = { LFt: [200, 120] };
  const legOutR  = { RFt: [200, 124] };

  if (side === 'L') return { ...base, ...armOutL, ...armTuckR, ...legTuckL, ...legOutR };
  if (side === 'R') return { ...base, ...armTuckL, ...armOutR, ...legOutL, ...legTuckR };
  // centre
  return { ...base, ...armTuckL, ...armTuckR, ...legTuckL, ...legTuckR };
}

/* ============================================================
   Per-exercise builders
   ============================================================ */

function deadhang() {
  return svgDoc(BAR, withSway(staticFig(hangPose(80)), 3, 4.2), 'dead hang');
}

function activehang() {
  return svgDoc(BAR, animateFig([hangPose(82), hangPose(72)], 3.2), 'active hang');
}

function scappull() {
  return svgDoc(BAR, animateFig([hangPose(80), hangPose(66)], 2.2), 'scap pull-up');
}

function scappush() {
  return svgDoc(FLOOR, animateFig([plankPose(112), plankPose(106)], 2.4), 'scap push-up');
}

function invrow() {
  return svgDoc(LOWBAR, animateFig([rowPose(108, 'bar'), rowPose(92, 'bar')], 2.6), 'inverted row');
}

function ringrow() {
  return svgDoc(RINGS_ROW, animateFig([rowPose(108, 'rings'), rowPose(92, 'rings')], 2.6), 'ring row');
}

function hollow() {
  return svgDoc(FLOOR, animateFig([hollowPose(0), hollowPose(3), hollowPose(0)], 3.6, { ease: false }), 'hollow hold');
}

function deadbug() {
  return svgDoc(FLOOR, animateFig([
    deadbugPose('C'), deadbugPose('L'),
    deadbugPose('C'), deadbugPose('R'),
  ], 3.6, { loop: true }), 'dead bug');
}

function bandassist() {
  // Pull-up cycle + an elastic accent line from bar to one foot
  const fig = animateFig([hangPose(80), hangPose(54), hangPose(80)], 3.0);
  const band = `
<path class="violet" d="M110,22 Q102,80 103,150">
  <animate attributeName="d" dur="3.0s" repeatCount="indefinite"
    values="M110,22 Q102,80 103,150;M110,22 Q104,60 103,124;M110,22 Q102,80 103,150"
    keyTimes="0;0.5;1" calcMode="spline" keySplines=".4 0 .2 1;.4 0 .2 1"/>
</path>`;
  return svgDoc(BAR, fig, 'banded pull-up', band);
}

function ringassist() {
  // Pull-up on rings with feet on the floor (stay on ground for assistance)
  const a = ringHangPose(96); a.LFt = [103, 148]; a.RFt = [117, 148];
  const b = ringHangPose(76); b.LFt = [103, 148]; b.RFt = [117, 148];
  return svgDoc(RINGS_LOW, animateFig([a, b, a], 3.0), 'ring assisted');
}

function chairassist() {
  // Pull-up with one foot resting on a chair seat (y=112)
  const make = (y) => {
    const p = hangPose(y);
    p.LFt = [88, 112];                                  // foot planted on chair seat
    p.RFt = [p.Hip[0] + 14, Math.min(p.Hip[1] + 22, 144)]; // other foot dangles, stays in frame
    return p;
  };
  return svgDoc(CHAIR, animateFig([make(72), make(50), make(72)], 3.0), 'chair assisted');
}

function negative() {
  // Start at the top, slowly lower; then quick reset
  return svgDoc(BAR, animateFig(
    [hangPose(54), hangPose(62), hangPose(70), hangPose(80)],
    5.0, { ease: true, loop: true }
  ), 'slow negative');
}

function jumpneg() {
  // Stand → jump to top → lower slowly → reset
  return svgDoc(BAR_GROUND, animateFig(
    [jumpStartPose(), hangPose(54), hangPose(64), hangPose(74), hangPose(82), jumpStartPose()],
    5.0
  ), 'jumping negative');
}

function isotop() {
  // Hold at top with micro tremor
  return svgDoc(BAR, animateFig(
    [hangPose(54, 0), hangPose(54, 1), hangPose(54, 0), hangPose(54, -1)],
    1.8, { ease: false }
  ), 'iso hold (top)');
}

function pullupTest() {
  return svgDoc(BAR, animateFig([hangPose(80), hangPose(54), hangPose(80)], 3.0), 'strict pull-up');
}

function defaultFigure() {
  return svgDoc(BAR, withSway(staticFig(hangPose(80)), 3, 4.2), 'movement');
}

/* ============================================================
   Public API
   ============================================================ */

const REGISTRY = {
  deadhang, activehang, scappull, scappush,
  invrow, ringrow,
  hollow, deadbug,
  bandassist, ringassist, chairassist,
  negative, jumpneg, isotop,
  test: pullupTest,
};

export function exerciseSvg(id) {
  const fn = REGISTRY[id];
  return (fn || defaultFigure)();
}

export function hasExerciseSvg(id) {
  return !!REGISTRY[id];
}
