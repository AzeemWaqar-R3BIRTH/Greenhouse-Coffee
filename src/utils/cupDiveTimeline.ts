export type CupIntroPhase = 'idle' | 'opening' | 'diving' | 'complete';

export interface CupDivePose {
  phase: CupIntroPhase;
  /** Normalized timeline progress in [0, 1] */
  progress: number;
  /** Vertical unseal lift of the lid before & during hinge swing (world units) */
  lidLift: number;
  /** Back-hinge swing-open angle in radians (negative swings lid up & away from camera) */
  lidAngleRad: number;
  /** Front brass clasp flip angle in radians */
  latchAngleRad: number;
  /** Interior crema glow & rosetta swirl rotation speed multiplier */
  vortexSpinRad: number;
  /** Opacity / intensity of golden crema portal light & steam burst [0..1] */
  aromaBloom: number;
  /** Camera world position */
  cameraPos: [number, number, number];
  /** Camera look-at target */
  cameraTarget: [number, number, number];
  /** Camera vertical FOV in degrees */
  cameraFovDelta: number;
  /** Overlay fade-out progress [0..1] at peak dive immersion into Chapter 01 */
  portalFadeOut: number;
}

export const CUP_DIVE_DURATION_SEC = 2.45;

export function easeOutCubic(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeInCubic(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t * t * t;
}

export function easeOutBack(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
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

/**
 * Evaluates a quadratic Bezier point between p0 -> p1 -> p2 for smooth cinematic camera arcs.
 */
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

export function shouldBypassCupIntro(search = '', prefersReducedMotion = false): boolean {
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
 * Computes the complete deterministic 3D choreography for:
 *  1. Sealed idle showcase (progress = 0)
 *  2. Brass clasp release + lid lift & swing open (0 -> 0.42)
 *  3. Camera overhead arc revealing swirling latte-art vortex inside the open cup (0.28 -> 0.68)
 *  4. Plunge straight down into the glowing espresso vortex & seamless crossfade into proposal (0.68 -> 1.0)
 */
export function evaluateCupDivePose(rawProgress: number): CupDivePose {
  const p = Math.max(0, Math.min(1, rawProgress));

  const phase: CupIntroPhase =
    p <= 0 ? 'idle' : p < 0.46 ? 'opening' : p < 1 ? 'diving' : 'complete';

  // Stage 1: Clasp pops + lid lifts slightly off rim, then swings back ~120 deg away from camera
  const latchProgress = Math.min(1, p / 0.14);
  const latchAngleRad = easeOutBack(latchProgress) * 1.15;

  const unsealLiftT = Math.min(1, p / 0.18);
  const swingOpenT = Math.max(0, Math.min(1, (p - 0.08) / 0.34));
  const lidLift = easeOutCubic(unsealLiftT) * 0.18 + easeOutCubic(swingOpenT) * 0.24;
  // Negative X rotation hinges the back-anchored lid UP and BACK (-Z), completely clearing the rim
  const lidAngleRad = swingOpenT === 0 ? 0 : -easeInOutCubic(swingOpenT) * 2.08;

  // Stage 2: Interior golden crema glow + steam burst ramps up as soon as lid breaks seal
  const aromaBloom = easeOutCubic(Math.min(1, Math.max(0, (p - 0.06) / 0.38)));
  const vortexSpinRad = p * Math.PI * 3.4 + easeInCubic(Math.max(0, (p - 0.45) / 0.55)) * Math.PI * 2.5;

  // Camera waypoints:
  // Hero front-3/4 angle (cup sits in upper-middle viewport above bottom dock) -> Overhead rim -> Inside cup vortex
  const startPos: [number, number, number] = [0.44, 2.72, 6.2];
  const rimHoverCtrl: [number, number, number] = [0.22, 4.15, 2.55];
  const overheadPos: [number, number, number] = [0.0, 3.55, 0.22];
  const insideDivePos: [number, number, number] = [0.0, 0.08, 0.0];

  const startTarget: [number, number, number] = [0.0, 0.48, 0.0];
  const overheadTarget: [number, number, number] = [0.0, 1.25, 0.0];
  const deepTarget: [number, number, number] = [0.0, -1.85, 0.0];

  let cameraPos: [number, number, number];
  let cameraTarget: [number, number, number];
  let cameraFovDelta = 0;

  if (p <= 0.18) {
    // Subtle pull-back anticipation while the brass clasp snaps & lid unseals
    const t = easeInOutCubic(p / 0.18);
    cameraPos = lerpVec3(startPos, [0.48, 2.86, 6.45], t);
    cameraTarget = lerpVec3(startTarget, [0.0, 0.92, 0.0], t);
    cameraFovDelta = lerp(0, -2, t);
  } else if (p <= 0.62) {
    // Graceful curved sweep over the open cup rim looking down at the glowing rosetta portal
    const t = easeInOutCubic((p - 0.18) / 0.44);
    cameraPos = quadBezierVec3([0.48, 2.86, 6.45], rimHoverCtrl, overheadPos, t);
    cameraTarget = lerpVec3([0.0, 0.92, 0.0], overheadTarget, t);
    cameraFovDelta = lerp(-2, 10, t);
  } else {
    // Smooth vertical plunge straight through the rim into the swirling espresso cup
    const rawT = (p - 0.62) / 0.38;
    const t = easeInOutCubic(rawT);
    cameraPos = lerpVec3(overheadPos, insideDivePos, t);
    cameraTarget = lerpVec3(overheadTarget, deepTarget, easeOutCubic(rawT));
    cameraFovDelta = lerp(10, 34, rawT * rawT);
  }

  // Smooth fade-out only during the final 13% when camera is already engulfed inside the glowing cup
  const portalFadeOut = p <= 0.87 ? 0 : easeInCubic((p - 0.87) / 0.13);

  return {
    phase,
    progress: p,
    lidLift,
    lidAngleRad,
    latchAngleRad,
    vortexSpinRad,
    aromaBloom,
    cameraPos,
    cameraTarget,
    cameraFovDelta,
    portalFadeOut,
  };
}
