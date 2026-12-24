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
  /** Normalized progress in [0, 1] across the full pour + etch + reveal choreography */
  progress: number;
  /** Smooth 0..1 progress of milk foam pool spreading inside the espresso crema ring */
  milkPoolRadius: number;
  /** Milk pour stream visibility/thickness factor [0..1] */
  streamFlow: number;
  /** Splash ripple energy radiating from the center pour point [0..1] */
  rippleEnergy: number;
  /** Pitcher group position in world space */
  pitcherPos: [number, number, number];
  /** Pitcher pour tilt around Z axis (radians; positive tilts spout left toward cup center) */
  pitcherTiltZ: number;
  /** Soft fade-in/out multiplier for pitcher entry and exit [0..1] */
  pitcherPresence: number;
  /** Greenhouse logo etching reveal progress [0..1] */
  logoReveal: number;
  /** Diminishing organic fluid swirl applied to logo during early etch [0..1] */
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
  /** Opacity of the bottom Enter Proposal action bar once art is finished [0..1] */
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

export const LATTE_POUR_DURATION_SEC = 4.6;
export const LATTE_EXIT_DURATION_SEC = 0.85;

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
 * Idle steaming espresso crema state shown before the visitor initiates the pour.
 */
export function evaluateLatteReadyPose(): LatteArtPose {
  return {
    phase: 'ready',
    progress: 0,
    milkPoolRadius: 0,
    streamFlow: 0,
    rippleEnergy: 0,
    pitcherPos: [3.9, 3.85, 0.35],
    pitcherTiltZ: 0.06,
    pitcherPresence: 0,
    logoReveal: 0,
    logoSwirl: 1,
    steamIntensity: 0.52,
    sheenSweep: 0,
    cameraPos: [0.0, 7.65, 1.35],
    cameraTarget: [0.0, 0.56, 0.2],
    cameraFovDelta: 0,
    enterUiOpacity: 0,
    statusLabel: 'Tap cup or button to pour your latte art',
  };
}

/**
 * Deterministic choreography for the Greenhouse Coffee Latte Art intro:
 *   0.00 -> 0.14  settling : Rich espresso crema shimmers as camera lifts smoothly into barista hero angle
 *   0.14 -> 0.50  pouring  : Brushed steel milk pitcher glides in, tilts smoothly, pours silky ivory microfoam
 *   0.50 -> 0.82  etching  : Pitcher exits cleanly while the exact Greenhouse logo etches into velvety foam
 *   0.82 -> 1.00  reveal   : Finished latte art breathes with steam, sheen highlight, and Enter Proposal CTA
 */
export function evaluateLatteArtPose(rawProgress: number): LatteArtPose {
  const p = clamp01(rawProgress);

  const phase: LatteIntroPhase =
    p < 0.14 ? 'settling' : p < 0.5 ? 'pouring' : p < 0.82 ? 'etching' : 'reveal';

  // Pitcher glides in from upper-right, pours steadily above cup rim, then smoothly lifts away
  const pitcherIn = easeOutCubic((p - 0.09) / 0.12);
  const pitcherOut = easeInCubic((p - 0.44) / 0.12);
  const pitcherPresence = clamp01(pitcherIn * (1 - pitcherOut));

  // Gentle circular barista wrist motion while pouring for authentic silky organic ripples
  const pourWaveT = clamp01((p - 0.17) / 0.28);
  const pourWobbleX = Math.sin(pourWaveT * Math.PI * 3.0) * 0.11 * pitcherPresence;
  const pourWobbleZ = Math.cos(pourWaveT * Math.PI * 2.0) * 0.07 * pitcherPresence;

  const restRightPos: [number, number, number] = [3.9, 3.85, 0.35];
  const pourAnchorPos: [number, number, number] = [1.46 + pourWobbleX, 2.38, 0.06 + pourWobbleZ];
  const exitHighPos: [number, number, number] = [4.1, 4.35, -0.4];

  let pitcherPos: [number, number, number];
  if (p < 0.44) {
    pitcherPos = lerpVec3(restRightPos, pourAnchorPos, pitcherIn);
  } else {
    pitcherPos = lerpVec3(pourAnchorPos, exitHighPos, pitcherOut);
  }

  // Smooth tilt into pour angle and upright return as pitcher lifts out
  const tiltUp = easeInOutCubic((p - 0.15) / 0.09);
  const tiltBack = easeInOutCubic((p - 0.42) / 0.1);
  const pitcherTiltZ = lerp(0.06, 0.72, tiltUp) * (1 - tiltBack) + 0.04 * tiltBack;

  // Milk stream ribbon flows steadily during [0.18 .. 0.45] then tapers cleanly
  const streamOn = easeOutCubic((p - 0.18) / 0.05);
  const streamOff = easeInCubic((p - 0.42) / 0.05);
  const streamFlow = clamp01(streamOn * (1 - streamOff));

  // Milk foam canvas blooms organically outward from espresso center while pouring
  const milkPoolRadius = easeOutQuint(clamp01((p - 0.19) / 0.32));

  // Fluid surface ripples spike during pour and gently relax into calm velvet stillness
  const rippleAttack = smoothstep(0.17, 0.25, p);
  const rippleDecay = 1 - smoothstep(0.45, 0.84, p);
  const rippleEnergy = clamp01(rippleAttack * rippleDecay);

  // Exact Greenhouse logo etching sequence: starts once foam bed is smooth & silky
  const logoReveal = easeInOutCubic(clamp01((p - 0.44) / 0.36));

  // Organic fluid advection swirl gently untwists so the logo snaps crystal sharp by p = 0.78
  const logoSwirl = clamp01(1 - easeOutCubic(clamp01((p - 0.44) / 0.34)));

  // Soft sunlit specular sheen glides smoothly across the finished latte art
  const sheenSweep = clamp01((p - 0.72) / 0.24);

  // Aroma steam ramps smoothly from gentle settling wisp into cozy warm steam
  const steamIntensity = lerp(0.28, 0.92, smoothstep(0.04, 0.55, p));

  // Camera glides smoothly from subtle hero tilt into crisp unobstructed overhead framing
  const startCam: [number, number, number] = [0.0, 7.65, 1.35];
  const arcCtrlCam: [number, number, number] = [0.18, 8.25, 1.15];
  const topHeroCam: [number, number, number] = [0.0, 8.65, 0.92];
  const finalCloseCam: [number, number, number] = [0.0, 8.05, 0.44];

  let cameraPos: [number, number, number];
  let cameraTarget: [number, number, number];
  let cameraFovDelta = 0;

  if (p < 0.52) {
    const t = easeInOutQuart(p / 0.52);
    cameraPos = quadBezierVec3(startCam, arcCtrlCam, topHeroCam, t);
    cameraTarget = lerpVec3([0.0, 0.56, 0.2], [0.0, 0.58, 0.2], t);
    cameraFovDelta = lerp(0, 0, t);
  } else {
    const t = easeInOutCubic((p - 0.52) / 0.48);
    cameraPos = lerpVec3(topHeroCam, finalCloseCam, t);
    cameraTarget = lerpVec3([0.0, 0.58, 0.2], [0.0, 0.58, 0.16], t);
    cameraFovDelta = lerp(0, -1.8, t);
  }

  // Enter button smoothly fades up once the Greenhouse logo is crisp & unmistakable
  const enterUiOpacity = smoothstep(0.79, 0.94, p);

  const statusLabel =
    phase === 'settling'
      ? 'Swirling freshly pulled espresso crema'
      : phase === 'pouring'
        ? 'Pouring velvety microfoam'
        : phase === 'etching'
          ? 'Crafting The Greenhouse latte art'
          : 'Entering your growth proposal';

  return {
    phase,
    progress: p,
    milkPoolRadius,
    streamFlow,
    rippleEnergy,
    pitcherPos,
    pitcherTiltZ,
    pitcherPresence,
    logoReveal,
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
    cameraPos: lerpVec3([0.0, 8.05, 0.44], [0.0, 1.48, 0.02], eased),
    cameraTarget: lerpVec3([0.0, 0.58, 0.16], [0.0, 0.85, 0.0], eased),
    cameraFovDelta: lerp(-1.8, 22, easeInCubic(t)),
    portalFadeOut: smoothstep(0.56, 1.0, t),
    creamVeilOpacity: smoothstep(0.28, 0.78, t) * 0.9,
  };
}
