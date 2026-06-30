// js/formcheck.js — optional camera-based form check using MediaPipe Pose.
// Lazy-loaded only when the user activates it. 100% on-device:
// the camera stream stays in the browser. The MediaPipe model files are
// fetched once from a CDN and cached by the browser.

const MP_VISION_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/vision_bundle.mjs';
const MP_WASM_BASE  = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm';
const MP_MODEL_URL  = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let _landmarker = null;
let _loading    = null;

/* ============================================================
   Public surface
   ============================================================ */

export function formCheckSupported() {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}

/**
 * Opens the form-check overlay. Resolves with { reps, flags } on accept
 * and { cancelled: true } if the user closes without accepting.
 */
export function openFormCheck({ exerciseName, targetReps }) {
  return new Promise((resolve) => {
    const overlay = buildOverlay(exerciseName, targetReps);
    document.body.appendChild(overlay);
    document.body.classList.add('fc-open');
    requestAnimationFrame(() => overlay.classList.add('show'));

    const state = {
      stream: null,
      rafId:  null,
      lastTs: -1,
      reps:   0,
      phase:  'down',                 // 'down' | 'up'
      peakElbowAngle: 180,
      hipYMin: Infinity, hipYMax: -Infinity,
      flags:  new Set(),
    };

    const els = {
      video:  overlay.querySelector('#fcVideo'),
      canvas: overlay.querySelector('#fcCanvas'),
      status: overlay.querySelector('#fcStatus'),
      count:  overlay.querySelector('#fcCount'),
      flags:  overlay.querySelector('#fcFlags'),
      hint:   overlay.querySelector('#fcHint'),
      close:  overlay.querySelector('#fcClose'),
      reset:  overlay.querySelector('#fcReset'),
      accept: overlay.querySelector('#fcAccept'),
    };

    const finish = (result) => {
      if (state.rafId) cancelAnimationFrame(state.rafId);
      if (state.stream) state.stream.getTracks().forEach(t => t.stop());
      overlay.classList.remove('show');
      document.body.classList.remove('fc-open');
      setTimeout(() => overlay.remove(), 220);
      resolve(result);
    };

    els.close.addEventListener('click', () => finish({ cancelled: true }));
    els.reset.addEventListener('click', () => {
      state.reps = 0; state.flags.clear();
      state.peakElbowAngle = 180;
      state.hipYMin = Infinity; state.hipYMax = -Infinity;
      renderCounter(els, state);
    });
    els.accept.addEventListener('click', () => finish({ reps: state.reps, flags: Array.from(state.flags) }));

    // Kick off the pipeline
    bootstrap(els, state).catch(err => {
      els.status.textContent = 'Form check failed: ' + (err?.message || err);
      els.hint.innerHTML = `<span class="pill warn">${navigator.onLine ? 'Try again' : 'Offline — needs internet on first run'}</span>`;
    });
  });
}

/* ============================================================
   Bootstrap: camera → model → loop
   ============================================================ */

async function bootstrap(els, state) {
  els.status.textContent = 'Requesting camera…';
  state.stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
    audio: false,
  });
  els.video.srcObject = state.stream;
  await els.video.play();

  // Size the canvas to the actual video frame
  els.canvas.width  = els.video.videoWidth  || 640;
  els.canvas.height = els.video.videoHeight || 480;
  const ctx = els.canvas.getContext('2d');

  els.status.textContent = 'Loading pose model…';
  const lm = await loadLandmarker();

  els.status.textContent = 'Step back — your hips, shoulders, head and wrists must all be visible.';
  els.hint.innerHTML = '<span class="pill ok">Ready</span>';

  const loop = () => {
    state.rafId = requestAnimationFrame(loop);
    const ts = performance.now();
    if (ts === state.lastTs) return;
    state.lastTs = ts;

    let result;
    try { result = lm.detectForVideo(els.video, ts); }
    catch { return; }

    ctx.clearRect(0, 0, els.canvas.width, els.canvas.height);
    const pts = result?.landmarks?.[0];
    if (!pts) return;

    drawSkeleton(ctx, pts, els.canvas.width, els.canvas.height);
    analyseFrame(pts, state, els);
  };
  loop();
}

async function loadLandmarker() {
  if (_landmarker) return _landmarker;
  if (_loading)   return _loading;
  _loading = (async () => {
    const { FilesetResolver, PoseLandmarker } = await import(/* @vite-ignore */ MP_VISION_URL);
    const vision = await FilesetResolver.forVisionTasks(MP_WASM_BASE);
    _landmarker = await PoseLandmarker.createFromOptions(vision, {
      baseOptions: { modelAssetPath: MP_MODEL_URL, delegate: 'GPU' },
      runningMode: 'VIDEO',
      numPoses:    1,
    });
    return _landmarker;
  })();
  return _loading;
}

/* ============================================================
   Rep counting
   ============================================================ */

// Landmark indices we use (MediaPipe Pose 33-point spec)
const NOSE = 0;
const LSh = 11, RSh = 12, LEl = 13, REl = 14, LWr = 15, RWr = 16, LHip = 23, RHip = 24;

function analyseFrame(p, s, els) {
  const elbowL = angle(p[LSh], p[LEl], p[LWr]);
  const elbowR = angle(p[RSh], p[REl], p[RWr]);
  const elbow  = (elbowL + elbowR) / 2;
  const wristY = (p[LWr].y + p[RWr].y) / 2;
  const noseY  = p[NOSE].y;
  const hipY   = (p[LHip].y + p[RHip].y) / 2;

  s.hipYMin = Math.min(s.hipYMin, hipY);
  s.hipYMax = Math.max(s.hipYMax, hipY);

  if (s.phase === 'down') {
    // Going up — elbows flexed and wrists above the nose (smaller Y == higher in frame)
    if (elbow < 90 && wristY < noseY) {
      s.phase = 'up';
      s.peakElbowAngle = elbow;
    }
  } else {
    // Track deepest squeeze of this rep
    s.peakElbowAngle = Math.min(s.peakElbowAngle, elbow);
    // Coming back down — arms extended again
    if (elbow > 160) {
      s.phase = 'down';
      s.reps += 1;
      if (s.peakElbowAngle > 80) s.flags.add('partial');
      const hipRange = s.hipYMax - s.hipYMin;
      // hipRange > 12% of frame height ≈ a lot of body english
      if (hipRange > 0.12) s.flags.add('kipping');
      s.hipYMin = Infinity; s.hipYMax = -Infinity;
      s.peakElbowAngle = 180;
      renderCounter(els, s);
    }
  }

  const phaseLabel = s.phase === 'up' ? 'PULL' : 'HANG';
  els.status.textContent = `${phaseLabel} · elbow ${Math.round(elbow)}°`;
}

function renderCounter(els, s) {
  els.count.textContent = s.reps;
  els.flags.innerHTML = '';
  if (s.flags.has('partial')) els.flags.insertAdjacentHTML('beforeend', '<span class="pill warn">Partial reps</span>');
  if (s.flags.has('kipping')) els.flags.insertAdjacentHTML('beforeend', '<span class="pill warn">Kipping detected</span>');
  if (s.reps > 0 && s.flags.size === 0) els.flags.insertAdjacentHTML('beforeend', '<span class="pill ok">Clean form</span>');
}

function angle(a, b, c) {
  if (!a || !b || !c) return 180;
  const v1x = a.x - b.x, v1y = a.y - b.y;
  const v2x = c.x - b.x, v2y = c.y - b.y;
  const dot = v1x * v2x + v1y * v2y;
  const m1 = Math.hypot(v1x, v1y), m2 = Math.hypot(v2x, v2y);
  const cos = dot / ((m1 * m2) || 1);
  return Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI;
}

/* ============================================================
   Skeleton overlay
   ============================================================ */

const SKELETON = [
  [LSh, LEl], [LEl, LWr],
  [RSh, REl], [REl, RWr],
  [LSh, RSh], [LSh, LHip], [RSh, RHip], [LHip, RHip],
];
const NODE_POINTS = [NOSE, LSh, RSh, LEl, REl, LWr, RWr, LHip, RHip];

function drawSkeleton(ctx, pts, w, h) {
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#34d399';
  ctx.beginPath();
  for (const [a, b] of SKELETON) {
    const pa = pts[a], pb = pts[b];
    if (!pa || !pb) continue;
    ctx.moveTo(pa.x * w, pa.y * h);
    ctx.lineTo(pb.x * w, pb.y * h);
  }
  ctx.stroke();

  ctx.fillStyle = '#a78bfa';
  for (const idx of NODE_POINTS) {
    const p = pts[idx];
    if (!p) continue;
    ctx.beginPath(); ctx.arc(p.x * w, p.y * h, 4.5, 0, Math.PI * 2); ctx.fill();
  }
}

/* ============================================================
   Overlay markup
   ============================================================ */

function buildOverlay(exerciseName, targetReps) {
  const div = document.createElement('div');
  div.className = 'fc-overlay';
  div.setAttribute('role', 'dialog');
  div.setAttribute('aria-modal', 'true');
  div.innerHTML = `
    <header class="fc-head">
      <div class="fc-head-text">
        <p class="eyebrow violet">form check · beta</p>
        <h2 class="fc-title">${exerciseName || 'Pull-up'}</h2>
      </div>
      <button class="icon-btn fc-close" id="fcClose" aria-label="Close form check">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
    </header>

    <div class="fc-stage">
      <video    id="fcVideo"  playsinline muted autoplay></video>
      <canvas   id="fcCanvas"></canvas>
      <div      id="fcStatus" class="fc-status">Starting…</div>
      <div      class="fc-counter">
        <div class="fc-count tabular" id="fcCount">0</div>
        <div class="fc-cap">reps${targetReps ? ` / ${targetReps}` : ''}</div>
      </div>
      <div      class="fc-flags" id="fcFlags"></div>
      <div      class="fc-hint"  id="fcHint"></div>
    </div>

    <footer class="fc-foot">
      <button class="btn ghost"     id="fcReset">Reset count</button>
      <button class="btn"           id="fcAccept">Use count →</button>
    </footer>
  `;
  return div;
}
