// js/exercises.js — single source of truth for movements.
// Used by the plan generator, session runner, and library view.

export const CATEGORIES = [
  { id: 'all',        label: 'All' },
  { id: 'foundation', label: 'Foundation' },
  { id: 'pull',       label: 'Pull' },
  { id: 'accessory',  label: 'Accessory' },
  { id: 'test',       label: 'Test' },
];

export const exercises = {

  deadhang: {
    name: 'Dead hang',
    type: 'time', primary: 'pull', category: 'foundation',
    summary: 'Passive hang from the bar/rings with relaxed shoulders. Builds grip + decompresses the spine.',
    cue: 'Full arm extension, shoulders relaxed up to the ears, slow breathing.',
    cues: [
      'Grip the bar shoulder-width, thumbs around.',
      'Let your shoulders rise toward your ears — fully passive.',
      'Breathe in through the nose, out through the mouth.',
      'Eyes forward, neck long.',
    ],
    mistakes: [
      'Death-gripping the bar — relax the forearms slightly.',
      'Holding the breath.',
      'Pulling actively (that\'s the next progression — active hang).',
    ],
    variants: {
      bar:   'Pronated (overhand), shoulder-width.',
      rings: 'Neutral grip on rings — kinder on wrists and elbows. Keep rings from spinning.',
    },
    durationGuide: 'Start at 5–10 s; build toward 30 s+.',
    whyItWorks: 'Grip endurance is the silent ceiling on every pull-up. The hang also opens the shoulder girdle and conditions the connective tissue you\'re about to load.',
    gif: 'assets/gifs/deadhang.gif',
  },

  activehang: {
    name: 'Active / scapular hang',
    type: 'time', primary: 'pull', category: 'foundation',
    summary: 'Hang with shoulder blades pulled down and back, away from the ears.',
    cue: 'Pull the shoulders down, lengthen the neck, chest slightly proud.',
    cues: [
      'Start from a dead hang.',
      'Pull the shoulder blades DOWN — like putting them in your back pockets.',
      'Arms stay completely straight.',
      'Lift the chest slightly toward the bar.',
    ],
    mistakes: [
      'Bending the elbows (that becomes a scap pull-up).',
      'Shrugging up instead of pulling down.',
      'Going too long — fatigue ruins the position.',
    ],
    variants: {
      bar:   'Standard overhand grip, shoulder-width.',
      rings: 'Neutral grip — let the rings turn out slightly as you engage.',
    },
    durationGuide: 'Hold 5–10 s for clean reps; build to 20 s.',
    whyItWorks: 'Trains scapular retraction + depression — the position every pull-up starts from. Skip this and you\'ll shrug your way through every set.',
    gif: 'assets/gifs/activehang.gif',
  },

  scappull: {
    name: 'Scapular pull-ups',
    type: 'reps', primary: 'pull', category: 'foundation',
    summary: 'From a dead hang, pull the shoulder blades down/back without bending the elbows.',
    cue: 'Arms stay straight — only the shoulder blades move. Slow tempo.',
    cues: [
      'Begin in a relaxed dead hang.',
      'Without bending the arms, pull the body up an inch or two using only the shoulder blades.',
      'Pause at the top, then lower under control to a full dead hang.',
      'Aim for 2 s up · 1 s pause · 2 s down.',
    ],
    mistakes: [
      'Bending the elbows.',
      'Shrugging up to the ears instead of pulling blades down.',
      'Rushing — speed kills the lesson.',
    ],
    variants: {
      bar:   'Overhand, shoulder-width.',
      rings: 'Neutral grip; rings invite slight turn-out at the top.',
    },
    repGuide: '3 × 5–10 with full control.',
    whyItWorks: 'Teaches your brain to initiate the pull from the back — not from the arms. This is the missing link for most beginners.',
    gif: 'assets/gifs/scappull.gif',
  },

  invrow: {
    name: 'Inverted row',
    type: 'reps', primary: 'pull', category: 'foundation',
    summary: 'Horizontal row under a low bar. Builds the pulling base for vertical work.',
    cue: 'Body in one straight line. Pull chest to the bar, pause 1 s, lower slowly.',
    cues: [
      'Set the bar at hip-to-chest height.',
      'Heels on the floor, body straight from head to heels.',
      'Squeeze the glutes and brace the core.',
      'Pull chest to the bar, elbows tucked roughly 45° to the body.',
    ],
    mistakes: [
      'Hips sagging or piking up.',
      'Flared elbows.',
      'Half-reps — chest must touch (or nearly touch) the bar.',
    ],
    variants: {
      bar:   'Use a low bar, gymnastic bar, or sturdy table edge.',
      rings: 'See "Ring row" — a smoother shoulder-friendly variant.',
    },
    repGuide: '3 × 8–12; raise feet on a step to scale up.',
    whyItWorks: 'Provides safe pulling volume your shoulders can absorb. Builds the upper back endurance every pull-up demands.',
    gif: 'assets/gifs/invrow.gif',
  },

  ringrow: {
    name: 'Ring row',
    type: 'reps', primary: 'pull', category: 'foundation',
    summary: 'Inverted row on gymnastic rings. Stable shoulder-friendly variant.',
    cue: 'Rings to ribs, elbows tight, hollow body throughout.',
    cues: [
      'Set rings at hip-to-chest height.',
      'Heels on the floor, body straight, light hollow.',
      'Pull rings toward the lower ribs, not the chin.',
      'Squeeze the shoulder blades at the top, lower in 2 s.',
    ],
    mistakes: [
      'Letting the elbows flare wide.',
      'Hips dropping at the bottom.',
      'Letting the rings swing around.',
    ],
    variants: {
      bar:   'Use the inverted-row instead.',
      rings: 'Lower the rings or step feet forward to make harder.',
    },
    repGuide: '3 × 8–12 with a 1 s squeeze at the top.',
    whyItWorks: 'Rings let the wrists rotate freely, sparing the elbows and giving you cleaner scapular retraction.',
    gif: 'assets/gifs/ringrow.gif',
  },

  bandassist: {
    name: 'Band-assisted pull-up',
    type: 'reps', primary: 'pull', category: 'pull',
    summary: 'Loop a resistance band over the bar and stand or kneel in it for assistance.',
    cue: 'Chin clears the bar at the top. Use the lightest band you can.',
    cues: [
      'Loop the band over the bar; tuck one knee or foot into the loop.',
      'Start from a full active hang.',
      'Pull until the chin is clearly over the bar.',
      'Lower in 2–3 s under control — don\'t bounce off the bottom.',
    ],
    mistakes: [
      'Using a band so heavy it launches you to the top.',
      'Stopping when the eyes (not the chin) reach the bar.',
      'Bouncing at the bottom of each rep.',
    ],
    variants: {
      bar:   'Standard overhand grip.',
      rings: 'Replace with "foot-assisted ring pull-up" below.',
    },
    repGuide: '3–4 × 5–8. Drop one band thickness when 5 × 8 is easy.',
    whyItWorks: 'Bands give the most help at the hardest part (bottom of the pull), gradually fading away as you near the top — perfect strength curve to learn the pattern.',
    gif: 'assets/gifs/bandassist.gif',
  },

  ringassist: {
    name: 'Foot-assisted ring pull-up',
    type: 'reps', primary: 'pull', category: 'pull',
    summary: 'On rings set low, feet stay on the floor to provide just enough help.',
    cue: 'Push only as much as needed — let the upper body do the work.',
    cues: [
      'Set rings at standing chest height; sit or stand under them.',
      'Heels on the floor in front of you.',
      'Pull yourself up until rings reach your chest, pushing through the heels just enough to complete the rep.',
      'Lower in 3 s.',
    ],
    mistakes: [
      'Over-pushing with the legs — defeats the purpose.',
      'Letting the rings spin out instead of pulling them down.',
      'Skipping the slow lower.',
    ],
    variants: {
      bar:   'Use a low pull-up bar with feet on a chair in front of you.',
      rings: 'Higher rings + heels closer to body = harder.',
    },
    repGuide: '3 × 5–8. Walk the feet further away to scale.',
    whyItWorks: 'Self-regulating assist — your legs give exactly the help you need on each rep, so you can train the full range honestly.',
    gif: 'assets/gifs/ringassist.gif',
  },

  chairassist: {
    name: 'Chair-assisted pull-up',
    type: 'reps', primary: 'pull', category: 'pull',
    summary: 'One or both feet rest lightly on a chair to offload bodyweight.',
    cue: 'Toe-tap only — drive with arms and back, not legs.',
    cues: [
      'Place a chair under the pull-up bar.',
      'Stand on the chair, grip the bar, then let the feet hang or rest one toe on the chair.',
      'Pull with the back; use the chair only as a safety net.',
      'Progress from two feet → one foot → toe-tap → no feet.',
    ],
    mistakes: [
      'Standing too much on the chair (the "push-up").',
      'Bouncing off the chair to fling yourself up.',
      'Skipping the slow lower.',
    ],
    variants: {
      bar:   'Standard overhand grip; chair or stool of safe height.',
      rings: 'Same idea with rings set just above standing height.',
    },
    repGuide: '3 × 5–8. Progress by reducing chair contact.',
    whyItWorks: 'Zero-equipment assistance — proves that you can train the full pattern with nothing more than a sturdy chair.',
    gif: 'assets/gifs/chairassist.gif',
  },

  negative: {
    name: 'Negative pull-up',
    type: 'reps', primary: 'pull', category: 'pull',
    summary: 'Jump or step to the top, then lower yourself as slowly as possible.',
    cue: 'Target a 5–8 second descent. Control all the way to a full dead hang.',
    cues: [
      'Use a chair or jump to start with chin over the bar.',
      'Squeeze the bar; engage the lats.',
      'Lower in 5–8 seconds — no faster.',
      'Finish in a full dead hang, arms straight.',
    ],
    mistakes: [
      'Dropping the last few inches.',
      'Letting the shoulders shrug up at the bottom.',
      'Doing too many sets — eccentrics are taxing.',
    ],
    variants: {
      bar:   'Standard overhand grip.',
      rings: 'Same drill on rings — be ready to stabilise more.',
    },
    repGuide: '3 × 3–5 negatives. Increase descent time before adding reps.',
    whyItWorks: 'Eccentric strength comes faster than concentric. Negatives let you load the muscles you don\'t yet have the strength to lift with.',
    gif: 'assets/gifs/negative.gif',
  },

  jumpneg: {
    name: 'Jumping pull-up + slow negative',
    type: 'reps', primary: 'pull', category: 'pull',
    summary: 'Explosive jump to the top, then a controlled slow lower.',
    cue: 'Use the legs only to reach the top. Lower in 5+ seconds.',
    cues: [
      'Set the bar within easy jump-reach.',
      'Crouch and jump up so the chin clears the bar.',
      'At the top: pause, squeeze, then lower in 5 s.',
      'Step back, reset, repeat.',
    ],
    mistakes: [
      'Using leg power on the way down too.',
      'Letting the body collapse off the bar.',
      'Going to failure — keep crisp reps.',
    ],
    variants: {
      bar:   'Standard overhand grip.',
      rings: 'Use lower rings; jump from a slight squat.',
    },
    repGuide: '3–4 × 3 reps. Quality over quantity.',
    whyItWorks: 'Bridges the gap between "I can lower myself" and "I can pull myself up". The jump lets you keep training the full range while building strength.',
    gif: 'assets/gifs/jumpneg.gif',
  },

  isotop: {
    name: 'Chin-over-bar iso hold',
    type: 'time', primary: 'pull', category: 'pull',
    summary: 'Hold at the top of the pull-up with chin clearly over the bar.',
    cue: 'Squeeze the back, drive elbows down, no shrugging.',
    cues: [
      'Jump or step to the top.',
      'Pull the chin clearly above the bar.',
      'Squeeze the shoulder blades down and back.',
      'Hold for the target time, then lower in 3 s.',
    ],
    mistakes: [
      'Chin barely on the bar — needs to be clearly over.',
      'Shrugging up to the ears.',
      'Holding the breath the entire time.',
    ],
    variants: {
      bar:   'Standard overhand grip.',
      rings: 'Same drill — rings will rotate, embrace it.',
    },
    durationGuide: 'Start at 3 s; build to 10 s holds.',
    whyItWorks: 'Builds the top-position strength most beginners lack. Also teaches what "fully locked over the bar" feels like.',
    gif: 'assets/gifs/isotop.gif',
  },

  hollow: {
    name: 'Hollow-body hold',
    type: 'time', primary: 'core', category: 'accessory',
    summary: 'Anti-extension core brace for a stable pulling line.',
    cue: 'Low back glued to the floor, arms by ears, legs straight.',
    cues: [
      'Lie on your back, arms overhead.',
      'Press the low back firmly into the floor — no gap.',
      'Lift the shoulders and legs just enough to keep the back flat.',
      'Breathe steadily through the hold.',
    ],
    mistakes: [
      'Letting the low back arch off the floor.',
      'Holding the breath.',
      'Lifting the head with the neck instead of with the core.',
    ],
    variants: {
      bar:   'Body-weight only.',
      rings: 'Body-weight only.',
    },
    durationGuide: '3 × 15–30 s holds.',
    whyItWorks: 'A locked midsection turns your pulling effort into vertical motion instead of leaking out as swing and kip.',
    gif: 'assets/gifs/hollow.gif',
  },

  deadbug: {
    name: 'Dead bug',
    type: 'reps', primary: 'core', category: 'accessory',
    summary: 'Anti-extension core control drill.',
    cue: 'Slow, deliberate opposite arm/leg extensions. Ribs down.',
    cues: [
      'Lie on your back; arms straight up, knees bent over hips.',
      'Press the low back into the floor.',
      'Slowly extend the opposite arm + opposite leg.',
      'Return and switch. Slow and controlled.',
    ],
    mistakes: [
      'Letting the low back arch as the leg lowers.',
      'Going too fast.',
      'Holding the breath.',
    ],
    variants: {
      bar:   'Body-weight only.',
      rings: 'Body-weight only.',
    },
    repGuide: '3 × 8–10 per side.',
    whyItWorks: 'Trains the anti-extension brace under moving load — exactly what your trunk has to do during a hanging pull.',
    gif: 'assets/gifs/deadbug.gif',
  },

  scappush: {
    name: 'Scapular push-up',
    type: 'reps', primary: 'push', category: 'accessory',
    summary: 'Push-up plank with only the shoulder blades protracting/retracting.',
    cue: 'Arms straight, slow tempo, big range.',
    cues: [
      'Start in a strong push-up plank position.',
      'Without bending the elbows, let the chest sink down between the shoulder blades.',
      'Then push the floor away to round the upper back.',
      'Slow tempo, big range.',
    ],
    mistakes: [
      'Bending the elbows.',
      'Letting the hips sag.',
      'Tiny range — go as far as you can in both directions.',
    ],
    variants: {
      bar:   'Body-weight only.',
      rings: 'Same drill on rings — significantly harder, scale by raising the rings.',
    },
    repGuide: '3 × 8–10 with a 2 s tempo.',
    whyItWorks: 'Balances all the pulling with healthy shoulder push pattern. Keeps the shoulder joint balanced.',
    gif: 'assets/gifs/scappush.gif',
  },

  test: {
    name: 'Strict pull-up — test attempt',
    type: 'reps', primary: 'test', category: 'test',
    summary: 'Fresh attempt at one clean, strict pull-up from a dead hang to chin over bar.',
    cue: 'Dead hang start → pull until chin clears the bar → controlled lower. No kipping.',
    cues: [
      'Be fully rested — at least 2–3 minutes after the warm-up.',
      'Start in a controlled dead hang, arms fully straight.',
      'Pull smoothly: lats and elbows lead.',
      'Chin clearly over the bar at the top — no chin-craning.',
      'Lower in 2–3 s to a full dead hang.',
    ],
    mistakes: [
      'Starting from a half-bent position.',
      'Kipping (using leg swing).',
      'Stopping when eyes hit the bar.',
      'Dropping off the bar at the end.',
    ],
    variants: {
      bar:   'Standard overhand grip, shoulder-width or slightly wider.',
      rings: 'A neutral-grip ring pull-up counts! Test with whichever feels strongest first.',
    },
    repGuide: '1 rep, fresh, fully strict. Stop the test the moment form breaks.',
    whyItWorks: 'The test IS the goal. Hitting it unlocks Phase 2.',
    gif: 'assets/gifs/test.gif',
  },

};

/* ---------- equipment helpers (used by plan generator) ---------- */
export function pickAssist(equipment) {
  if (equipment.bands)  return 'bandassist';
  if (equipment.rings)  return 'ringassist';
  return 'chairassist';
}
export function pickRow(equipment) {
  return equipment.rings ? 'ringrow' : 'invrow';
}

/* ---------- library helpers ---------- */
export function listExercises() {
  return Object.entries(exercises).map(([id, ex]) => ({ id, ...ex }));
}
export function getExercise(id) {
  const ex = exercises[id];
  return ex ? { id, ...ex } : null;
}
