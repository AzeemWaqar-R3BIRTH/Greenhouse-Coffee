export type LatteIntroPhase =
  | 'ready'
  | 'settling'
  | 'pouring'
  | 'etching'
  | 'reveal'
  | 'entering'
  | 'complete';

export interface LatteArtPose {
  phase: LatteIntroPhase;
  /** Normalized progress in [0, 1] across the full pour + reveal choreography */
  progress: number;
  /** Smooth 0..1 progress of outer tulip cradle base painted by the milk stream */
  milkPoolRadius: number;
  /** Milk pour stream visibility/thickness factor [0..1] */
  streamFlow: number;
  /** Live world-space impact point on the espresso surface where the milk ribbon lands */
  impactPos: [number, number, number];
  /** Splash ripple energy radiating from the live pour impact point [0..1] */
  rippleEnergy: number;
  /** Pitcher group position in world space */
  pitcherPos: [number, number, number];
  /** Pitcher pour tilt around Z axis (radians; positive tilts spout left toward cup center) */
  pitcherTiltZ: number;
  /** Soft fade-in/out multiplier for pitcher entry and exit [0..1] */
  pitcherPresence: number;
  /** Stacked rosetta fern leaves reveal progress [0..1] (completes while stream pours) */
  logoReveal: number;
  /** Crowning heart reveal progress [0..1] (blooms directly under stream before cut) */
  heartReveal: number;
  /** Final center draw-through pull stroke progress [0..1] (traces right under moving stream) */
  drawThrough: number;
  /** Diminishing organic fluid swirl applied early during pour [0..1] */
  logoSwirl: number;
  /** Rising warm aroma steam intensity [0..1] */
  steamIntensity: number;
  /** Subtle ambient sheen sweep across finished latte surface [0..1] */
  sheenSweep: number;
  /** Camera world position */
  cameraPos: [number, number, number];
  /** Camera look-at target */
  cameraTarget: [number, number, number];
  /** Additional FOV offset in degrees */
  cameraFovDelta: number;
  /** Opacity of the bottom action dock once art is finished [0..1] */
  enterUiOpacity: number;
  /** Minimal status copy displayed softly during active pour */
  statusLabel: string;
}

export interface LatteExitPose {
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  cameraFovDelta: number;
  portalFadeOut: number;
  creamVeilOpacity: number;
}

export const LATTE_POUR_DURATION_SEC = 6.2;
export const LATTE_EXIT_DURATION_SEC = 0.85;

// Dramatic low 3/4 coffee bar starting camera (deliberately NOT top-down at start)
const READY_CAM_POS: [number, number, number] = [1.75, 2.02, 6.05];
const READY_CAM_TARGET: [number, number, number] = [0.0, 0.68, 0.0];

// Crisp unobstructed top-down hero shot to showcase the finished rosetta latte art
const FINAL_TOP_CAM_POS: [number, number, number] = [0.0, 7.65, 0.42];
const FINAL_TOP_CAM_TARGET: [number, number, number] = [0.0, 0.58, 0.12];

// Cup disc radius (matches buildLatteArtScene.ts latteDiscGeo radius)
const LATTE_DISC_RADIUS = 1.196;

function clamp01(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

export function easeInCubic(t: number): number {
  const c = clamp01(t);
  return c * c * c;
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeInOutQuart(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
}

export function easeOutQuint(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 5);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpVec3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function quadBezierVec3(
  p0: readonly [number, number, number],
  p1: readonly [number, number, number],
  p2: readonly [number, number, number],
  t: number
): [number, number, number] {
  const inv = 1 - t;
  return [
    inv * inv * p0[0] + 2 * inv * t * p1[0] + t * t * p2[0],
    inv * inv * p0[1] + 2 * inv * t * p1[1] + t * t * p2[1],
    inv * inv * p0[2] + 2 * inv * t * p1[2] + t * t * p2[2],
  ];
}

export function shouldBypassLatteIntro(search = '', prefersReducedMotion = false): boolean {
  if (prefersReducedMotion) return true;
  if (!search) return false;
  try {
    const params = new URLSearchParams(search);
    return params.get('autostart') === '1';
  } catch {
    return false;
  }
}

/**
 * Low 3/4 coffee bar idle view with steaming espresso crema waiting for the user to initiate the pour.
 */
export function evaluateLatteReadyPose(): LatteArtPose {
  return {
    phase: 'ready',
    progress: 0,
    milkPoolRadius: 0,
    streamFlow: 0,
    impactPos: [0.0, 0.892, 0.56],
    rippleEnergy: 0,
    pitcherPos: [4.35, 3.65, 0.5],
    pitcherTiltZ: 0.06,
    pitcherPresence: 0,
    logoReveal: 0,
    heartReveal: 0,
    drawThrough: 0,
    logoSwirl: 1,
    steamIntensity: 0.82,
    sheenSweep: 0,
    cameraPos: [...READY_CAM_POS],
    cameraTarget: [...READY_CAM_TARGET],
    cameraFovDelta: 0,
    enterUiOpacity: 0,
    statusLabel: 'Tap cup or button to pour your latte art',
  };
}

/**
 * Synchronized real-time barista pour choreography (zero ghost drawing after stream shuts off!):
 *   0.00 -> 0.16  settling : Low 3/4 side view begins craning up toward cup as espresso swirls & pitcher glides in
 *   0.16 -> 0.66  pouring  : Milk stream paints tulip wings, wiggles row-by-row drawing all 6 rosetta leaves, then crowns the heart LIVE
 *   0.66 -> 0.77  etching  : In one continuous unbroken lift, pitcher draws the thin stream straight top-to-bottom slicing the crisp spine
 *   0.77 -> 1.00  reveal   : Stream cuts off cleanly at EXACT moment art finishes; pitcher exits, camera settles top-down & enters proposal
 */
export function evaluateLatteArtPose(rawProgress: number): LatteArtPose {
  const p = clamp01(rawProgress);

  const phase: LatteIntroPhase =
    p < 0.16 ? 'settling' : p < 0.66 ? 'pouring' : p < 0.77 ? 'etching' : 'reveal';

  // Pitcher enters smoothly from upper right, pours steadily over EVERY single stroke, then exits cleanly after 0.77
  const pitcherIn = easeOutCubic((p - 0.06) / 0.12);
  const pitcherOut = easeInCubic((p - 0.76) / 0.13);
  const pitcherPresence = clamp01(pitcherIn * (1 - pitcherOut));

  // Synchronized art progress (ALL finish at or before p = 0.76 while stream is ON!)
  //   Base wings:   [0.18 .. 0.30]
  //   6 Leaves:     [0.25 .. 0.59]
  //   Crown Heart:  [0.57 .. 0.67]
  //   Spine Cut:    [0.66 .. 0.75]
  const milkPoolRadius = easeOutCubic(clamp01((p - 0.17) / 0.18));
  const logoReveal = clamp01((p - 0.25) / 0.34);
  const heartReveal = easeOutCubic(clamp01((p - 0.56) / 0.11));
  const drawThrough = easeInOutCubic(clamp01((p - 0.66) / 0.095));

  // Continuous barista stream impact point matching the EXACT active part being drawn in disc coordinates:
  //   disc p.y = -0.58 (bottom wing) -> +0.29 (top leaf) -> +0.50 (heart) -> back down to -0.56 (continuous spine cut!)
  //   world Z = -discY * LATTE_DISC_RADIUS
  let impactDiscY: number;
  let wiggleX = 0;
  let liftForCut = 0;

  if (p < 0.25) {
    // Initial tulip cradle base pour right at bottom center
    impactDiscY = lerp(-0.52, -0.42, clamp01((p - 0.16) / 0.09));
  } else if (p < 0.59) {
    // Rhythmic barista wiggle stepping cleanly row-by-row upward across all 6 rosetta leaves
    const leafT = clamp01((p - 0.25) / 0.34);
    impactDiscY = lerp(-0.38, 0.29, leafT);
    const wiggleAmp = lerp(0.18, 0.09, leafT);
    wiggleX = Math.sin(leafT * Math.PI * 12.0) * wiggleAmp;
  } else if (p < 0.665) {
    // Settle dead-center over 12 o'clock as the crowning plump heart blooms directly under the stream
    const hT = easeInOutCubic(clamp01((p - 0.59) / 0.075));
    impactDiscY = lerp(0.29, 0.5, hT);
  } else {
    // Unbroken real-barista pull-through stroke: lift slightly higher and pull swiftly top -> bottom slicing the center spine
    const cutT = easeInOutCubic(clamp01((p - 0.665) / 0.09));
    impactDiscY = lerp(0.5, -0.56, cutT);
    liftForCut = Math.sin(cutT * Math.PI * 0.5) * 0.42;
  }

  const impactZ = -impactDiscY * LATTE_DISC_RADIUS;
  const impactPos: [number, number, number] = [wiggleX, 0.892, impactZ];

  // Pitcher spout tracks smoothly behind and slightly right of the live moving milk impact point
  const restRightPos: [number, number, number] = [4.35, 3.65, 0.5];
  const pourAnchorPos: [number, number, number] = [
    1.18 + wiggleX * 0.72,
    2.04 + liftForCut,
    impactZ + 0.02,
  ];
  const exitHighPos: [number, number, number] = [4.35, 4.25, 0.75];

  let pitcherPos: [number, number, number];
  if (p < 0.76) {
    pitcherPos = lerpVec3(restRightPos, pourAnchorPos, pitcherIn);
  } else {
    pitcherPos = lerpVec3(pourAnchorPos, exitHighPos, pitcherOut);
  }

  // Smooth tilt into pour and graceful level-up right as stream shuts off at p = 0.76
  const tiltUp = easeInOutCubic((p - 0.12) / 0.08);
  const tiltBack = easeInOutCubic((p - 0.74) / 0.1);
  const pourAngle = p < 0.66 ? 0.78 : lerp(0.78, 0.58, drawThrough);
  const pitcherTiltZ = lerp(0.06, pourAngle, tiltUp) * (1 - tiltBack) + 0.04 * tiltBack;

  // Milk stream ribbon stays ON continuously for the entire creation [0.16 .. 0.765] then stops cleanly
  const streamOn = easeOutCubic((p - 0.16) / 0.04);
  const streamOff = easeInCubic((p - 0.74) / 0.035);
  const streamFlow = clamp01(streamOn * (1 - streamOff));

  // Active fluid ripples radiate from the live stream spot and calm quickly once pour stops
  const rippleAttack = smoothstep(0.16, 0.22, p);
  const rippleDecay = 1 - smoothstep(0.74, 0.9, p);
  const rippleEnergy = clamp01(rippleAttack * rippleDecay);

  // Tiny subtle settling vortex early that vanishes smoothly as crisp leaves lock in
  const logoSwirl = clamp01(1 - easeOutCubic(clamp01((p - 0.18) / 0.42)));

  // Soft sunlit specular sheen sweeps diagonally across the completed rosetta once pitcher clears
  const sheenSweep = clamp01((p - 0.79) / 0.19);

  // Cozy rising steam strong at low angle, gentle overhead so finished art stays crisp
  const steamIntensity = lerp(0.82, 0.28, smoothstep(0.28, 0.76, p));

  // Sweeping cinematic crane & pan camera choreography:
  //   0.00 -> 0.46: sweeps upward from dramatic low 3/4 counter angle up to inviting barista POV tracking the live pour
  //   0.46 -> 0.84: glides smoothly straight overhead as the spine finishes and pitcher clears
  //   0.84 -> 1.00: rests overhead showcasing the finished rosetta cleanly before auto dive
  const midCamPos: [number, number, number] = [0.68, 5.45, 2.55];
  const midArcCtrl: [number, number, number] = [1.85, 3.85, 4.3];
  const midCamTarget: [number, number, number] = [0.0, 0.76, 0.02];

  let cameraPos: [number, number, number];
  let cameraTarget: [number, number, number];
  let cameraFovDelta = 0;

  if (p < 0.46) {
    const t = easeInOutQuart(p / 0.46);
    cameraPos = quadBezierVec3(READY_CAM_POS, midArcCtrl, midCamPos, t);
    cameraTarget = lerpVec3(READY_CAM_TARGET, midCamTarget, t);
    cameraFovDelta = lerp(0, -0.8, t);
  } else {
    const t = easeInOutCubic((p - 0.46) / 0.38);
    const overheadCtrl: [number, number, number] = [0.16, 7.25, 1.25];
    cameraPos = quadBezierVec3(midCamPos, overheadCtrl, FINAL_TOP_CAM_POS, t);
    cameraTarget = lerpVec3(midCamTarget, FINAL_TOP_CAM_TARGET, t);
    cameraFovDelta = lerp(-0.8, -2.0, t);
  }

  const enterUiOpacity = smoothstep(0.85, 0.97, p);

  const statusLabel =
    phase === 'settling'
      ? 'Swirling freshly pulled espresso crema'
      : phase === 'pouring'
        ? 'Pouring the rosetta leaves live'
        : phase === 'etching'
          ? 'Pulling the final center cut'
          : 'Entering your growth proposal';

  return {
    phase,
    progress: p,
    milkPoolRadius,
    streamFlow,
    impactPos,
    rippleEnergy,
    pitcherPos,
    pitcherTiltZ,
    pitcherPresence,
    logoReveal,
    heartReveal,
    drawThrough,
    logoSwirl,
    steamIntensity,
    sheenSweep,
    cameraPos,
    cameraTarget,
    cameraFovDelta,
    enterUiOpacity,
    statusLabel,
  };
}

/**
 * Smooth zoom-into-cup transition when entering the proposal after the latte art completes.
 */
export function evaluateLatteExitPose(rawExitProgress: number): LatteExitPose {
  const t = clamp01(rawExitProgress);
  const eased = easeInOutCubic(t);
  return {
    cameraPos: lerpVec3(FINAL_TOP_CAM_POS, [0.0, 1.48, 0.02], eased),
    cameraTarget: lerpVec3(FINAL_TOP_CAM_TARGET, [0.0, 0.85, 0.0], eased),
    cameraFovDelta: lerp(-2.0, 22, easeInCubic(t)),
    portalFadeOut: smoothstep(0.56, 1.0, t),
    creamVeilOpacity: smoothstep(0.28, 0.78, t) * 0.9,
  };
}
