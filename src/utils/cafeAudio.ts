// Engaging procedural Web Audio synthesizer & mobile/tablet gesture unlocker
// (Zero external audio files / zero 404s; tuned for iOS Safari, iPadOS, Android & Desktop)

import type { ArchitectureViewPreset } from './growthArchitecture';

export type CafeAudioState = 'unavailable' | 'suspended' | 'running';

interface MasterAudioBus {
  dryInput: GainNode;
  wetInput: GainNode;
  masterGain: GainNode;
}

// 1-sample silent PCM WAV data URI used once inside user gestures so iOS Safari
// routes subsequent Web Audio playback cleanly on mobile & tablet devices.
const SILENT_WAV_DATA_URI =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

// Lush, coffeehouse-inspired Rhodes/kalimba chord voicings for stations 01..08
const STATION_CHORDS_HZ: ReadonlyArray<readonly [number, number, number, number]> = [
  [349.23, 440.0, 523.25, 659.25], // 01 Reels: Fmaj9
  [293.66, 349.23, 440.0, 523.25], // 02 Static Posts: Dm9
  [466.16, 587.33, 698.46, 880.0], // 03 Social Management: Bbmaj7
  [261.63, 329.63, 440.0, 587.33], // 04 Performance Marketing: C6/9
  [392.0, 493.88, 587.33, 698.46], // 05 SEO & Local SEO: G11
  [440.0, 523.25, 659.25, 783.99], // 06 AI SEO & GEO: Am9
  [311.13, 392.0, 466.16, 587.33], // 07 Website Support: Ebmaj7
  [349.23, 523.25, 659.25, 880.0], // 08 Analytics & Reporting: Fmaj13
];

// Gentle 4-chord botanical espresso bar progression for background lounge pulse
const AMBIENT_PROGRESSION: ReadonlyArray<readonly [number, number, number, number]> = [
  [220.0, 349.23, 440.0, 659.25], // Fmaj9 warm pad
  [220.0, 293.66, 349.23, 523.25], // Dm9 warm pad
  [233.08, 349.23, 466.16, 587.33], // Bbmaj7 warm pad
  [261.63, 392.0, 440.0, 587.33], // C6/9 warm pad
];

const LAYER_PENTATONIC_HZ = [
  293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0,
];

let audioCtx: AudioContext | null = null;
let masterBus: MasterAudioBus | null = null;
let silentMediaUnlocked = false;
let gestureListenersInstalled = false;

let ambientActive = false;
let ambientTimerId: number | null = null;
let ambientBarIndex = 0;
let lastSweepTimestamp = 0;
let lastSweepRatio = -1;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null
  );
}

function ensureMasterBus(ctx: AudioContext): MasterAudioBus {
  if (masterBus) return masterBus;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-16, ctx.currentTime);
  compressor.knee.setValueAtTime(18, ctx.currentTime);
  compressor.ratio.setValueAtTime(3.2, ctx.currentTime);
  compressor.attack.setValueAtTime(0.004, ctx.currentTime);
  compressor.release.setValueAtTime(0.18, ctx.currentTime);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0.86, ctx.currentTime);

  const toneWarmth = ctx.createBiquadFilter();
  toneWarmth.type = 'lowpass';
  toneWarmth.frequency.setValueAtTime(4800, ctx.currentTime);
  toneWarmth.Q.setValueAtTime(0.6, ctx.currentTime);

  const dryInput = ctx.createGain();
  dryInput.gain.setValueAtTime(1.0, ctx.currentTime);

  // Subtle warm acoustic room delay return (zero harsh hiss)
  const wetInput = ctx.createGain();
  wetInput.gain.setValueAtTime(0.26, ctx.currentTime);

  const delayNode = ctx.createDelay(1.0);
  delayNode.delayTime.setValueAtTime(0.24, ctx.currentTime);

  const delayFilter = ctx.createBiquadFilter();
  delayFilter.type = 'lowpass';
  delayFilter.frequency.setValueAtTime(1900, ctx.currentTime);

  const feedback = ctx.createGain();
  feedback.gain.setValueAtTime(0.28, ctx.currentTime);

  dryInput.connect(toneWarmth);
  wetInput.connect(delayNode);
  delayNode.connect(delayFilter);
  delayFilter.connect(feedback);
  feedback.connect(delayNode);
  delayFilter.connect(toneWarmth);

  toneWarmth.connect(compressor);
  compressor.connect(masterGain);
  masterGain.connect(ctx.destination);

  masterBus = { dryInput, wetInput, masterGain };
  return masterBus;
}

function triggerSilentMobileSessionWake(): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;

  // Enable iOS 16.4+/17+ playback session so muted hardware toggle does not silence active sound
  try {
    const navWithSession = navigator as Navigator & { audioSession?: { type: string } };
    if (navWithSession.audioSession && navWithSession.audioSession.type !== 'playback') {
      navWithSession.audioSession.type = 'playback';
    }
  } catch {
    // Ignore unsupported audioSession APIs
  }

  if (silentMediaUnlocked || typeof Audio === 'undefined') return;
  try {
    const el = new Audio(SILENT_WAV_DATA_URI);
    el.setAttribute('playsinline', 'true');
    el.volume = 0.01;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.then === 'function') {
      void playPromise
        .then(() => {
          silentMediaUnlocked = true;
          el.pause();
        })
        .catch(() => {
          // Will retry on the next genuine pointer/touch gesture
        });
    }
  } catch {
    // Ignore Audio element construction issues in restricted environments
  }
}

/**
 * Synchronously unlocks Web Audio inside mobile/tablet touch, pointer, or click handlers.
 */
export function unlockCafeAudio(): AudioContext | null {
  const Ctx = getAudioContextConstructor();
  if (!Ctx) return null;

  triggerSilentMobileSessionWake();

  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new Ctx();
    masterBus = null;
  }

  ensureMasterBus(audioCtx);

  if (audioCtx.state === 'suspended') {
    try {
      // Synchronous 1-sample buffer kick required by older mobile WebKit builds
      const emptyBuffer = audioCtx.createBuffer(1, 1, 22050);
      const source = audioCtx.createBufferSource();
      source.buffer = emptyBuffer;
      source.connect(audioCtx.destination);
      source.start(0);
    } catch {
      // Ignore if context forbids buffer before resume
    }
    void audioCtx.resume().catch(() => {
      // Retry happens on next gesture
    });
  }

  return audioCtx;
}

export function getCafeAudioState(): CafeAudioState {
  if (!audioCtx) {
    return getAudioContextConstructor() ? 'suspended' : 'unavailable';
  }
  if (audioCtx.state === 'running') return 'running';
  return 'suspended';
}

export function installGestureAudioUnlocker(onUnlocked?: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  if (gestureListenersInstalled) return () => {};
  gestureListenersInstalled = true;

  const events: Array<keyof WindowEventMap> = ['pointerdown', 'touchstart', 'click', 'keydown'];

  const handleFirstGesture = () => {
    const ctx = unlockCafeAudio();
    if (!ctx) return;
    if (ctx.state === 'running') {
      cleanup();
      onUnlocked?.();
    } else {
      void ctx.resume().then(() => {
        if (ctx.state === 'running') {
          cleanup();
          onUnlocked?.();
        }
      });
    }
  };

  const cleanup = () => {
    gestureListenersInstalled = false;
    for (const ev of events) {
      window.removeEventListener(ev, handleFirstGesture, true);
    }
  };

  for (const ev of events) {
    window.addEventListener(ev, handleFirstGesture, { capture: true, passive: true });
  }

  return cleanup;
}

function runWithReadyAudio(callback: (ctx: AudioContext, bus: MasterAudioBus) => void): void {
  const ctx = unlockCafeAudio();
  if (!ctx) return;

  const invoke = () => {
    if (ctx.state !== 'running') return;
    const bus = ensureMasterBus(ctx);
    callback(ctx, bus);
  };

  if (ctx.state === 'running') {
    invoke();
  } else {
    void ctx
      .resume()
      .then(() => {
        invoke();
      })
      .catch(() => {
        // Suspended until user gesture unlocks audio
      });
  }
}

function playWarmRhodesNote(
  ctx: AudioContext,
  bus: MasterAudioBus,
  freq: number,
  startAt: number,
  durationSec: number,
  peakGain: number,
  sendToEcho = true
): void {
  const oscFundamental = ctx.createOscillator();
  const oscTine = ctx.createOscillator();
  const noteGain = ctx.createGain();
  const tineGain = ctx.createGain();

  oscFundamental.type = 'triangle';
  oscFundamental.frequency.setValueAtTime(freq, startAt);

  // Electric piano tine sparkle overtone that decays faster than fundamental
  oscTine.type = 'sine';
  oscTine.frequency.setValueAtTime(freq * 2.0, startAt);

  tineGain.gain.setValueAtTime(0.0001, startAt);
  tineGain.gain.linearRampToValueAtTime(0.32, startAt + 0.008);
  tineGain.gain.exponentialRampToValueAtTime(0.0001, startAt + Math.min(0.18, durationSec * 0.45));

  noteGain.gain.setValueAtTime(0.0001, startAt);
  noteGain.gain.linearRampToValueAtTime(peakGain, startAt + 0.014);
  noteGain.gain.exponentialRampToValueAtTime(peakGain * 0.42, startAt + durationSec * 0.38);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + durationSec);

  oscFundamental.connect(noteGain);
  oscTine.connect(tineGain);
  tineGain.connect(noteGain);

  noteGain.connect(bus.dryInput);
  if (sendToEcho) {
    noteGain.connect(bus.wetInput);
  }

  oscFundamental.start(startAt);
  oscTine.start(startAt);
  oscFundamental.stop(startAt + durationSec + 0.03);
  oscTine.stop(startAt + durationSec + 0.03);
}

function playPorcelainSaucerTap(
  ctx: AudioContext,
  bus: MasterAudioBus,
  startAt: number,
  bright = 1.0
): void {
  const tapA = ctx.createOscillator();
  const tapB = ctx.createOscillator();
  const tapGain = ctx.createGain();

  tapA.type = 'sine';
  tapA.frequency.setValueAtTime(1680 * bright, startAt);
  tapA.frequency.exponentialRampToValueAtTime(1320 * bright, startAt + 0.035);

  tapB.type = 'sine';
  tapB.frequency.setValueAtTime(2840 * bright, startAt);

  tapGain.gain.setValueAtTime(0.0001, startAt);
  tapGain.gain.linearRampToValueAtTime(0.075, startAt + 0.003);
  tapGain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.065);

  tapA.connect(tapGain);
  tapB.connect(tapGain);
  tapGain.connect(bus.dryInput);

  tapA.start(startAt);
  tapB.start(startAt);
  tapA.stop(startAt + 0.075);
  tapB.stop(startAt + 0.075);
}

/**
 * Plays a distinct tactile porcelain saucer tap + rolled barista Rhodes chord for the chosen service (0..7).
 */
export function playCeramicChime(enabled: boolean, pitchIndex = 0): void {
  if (!enabled) return;
  runWithReadyAudio((ctx, bus) => {
    const now = ctx.currentTime;
    const idx = Math.abs(pitchIndex) % STATION_CHORDS_HZ.length;
    const chord = STATION_CHORDS_HZ[idx];

    playPorcelainSaucerTap(ctx, bus, now, 0.94 + idx * 0.035);

    chord.forEach((freq, noteIdx) => {
      const onset = now + 0.012 + noteIdx * 0.048;
      const gain = noteIdx === 0 ? 0.14 : noteIdx === 3 ? 0.085 : 0.11;
      playWarmRhodesNote(ctx, bus, freq, onset, 0.72 - noteIdx * 0.06, gain, true);
    });
  });
}

/**
 * Plays a warm porcelain button click + harmonic interval audible cleanly on phone & tablet speakers.
 */
export function playSoftClick(enabled: boolean): void {
  if (!enabled) return;
  runWithReadyAudio((ctx, bus) => {
    const now = ctx.currentTime;
    playPorcelainSaucerTap(ctx, bus, now, 1.04);
    playWarmRhodesNote(ctx, bus, 587.33, now + 0.005, 0.16, 0.09, false);
    playWarmRhodesNote(ctx, bus, 880.0, now + 0.045, 0.22, 0.07, true);
  });
}

/**
 * Plays expressive camera preset transitions when switching between Full Stack, Creative & Paid, and Search & Web.
 */
export function playPresetTransition(enabled: boolean, preset: ArchitectureViewPreset): void {
  if (!enabled) return;
  runWithReadyAudio((ctx, bus) => {
    const now = ctx.currentTime;
    const notes =
      preset === 'overview'
        ? [349.23, 523.25, 659.25]
        : preset === 'creative'
          ? [392.0, 493.88, 783.99]
          : [329.63, 440.0, 659.25];

    playPorcelainSaucerTap(ctx, bus, now, 0.96);
    notes.forEach((freq, i) => {
      playWarmRhodesNote(ctx, bus, freq, now + i * 0.055, 0.55, 0.105, true);
    });
  });
}

/**
 * Plays a pitched warm harmonic step as the user expands/separates the 3D coffee mug layers.
 */
export function playLayerSweep(enabled: boolean, ratio0to1: number): void {
  if (!enabled) return;
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (nowMs - lastSweepTimestamp < 95 && Math.abs(ratio0to1 - lastSweepRatio) < 0.05) {
    return;
  }
  lastSweepTimestamp = nowMs;
  lastSweepRatio = ratio0to1;

  const clamped = Math.max(0, Math.min(1, ratio0to1));
  const noteIdx = Math.min(
    LAYER_PENTATONIC_HZ.length - 1,
    Math.floor(clamped * LAYER_PENTATONIC_HZ.length)
  );
  const rootHz = LAYER_PENTATONIC_HZ[noteIdx];

  runWithReadyAudio((ctx, bus) => {
    const now = ctx.currentTime;
    playWarmRhodesNote(ctx, bus, rootHz, now, 0.28, 0.075, true);
    playWarmRhodesNote(ctx, bus, rootHz * 1.5, now + 0.025, 0.24, 0.045, true);
  });
}

/**
 * Plays a theatrical multi-stage brass clasp release, porcelain lid unseal,
 * and ascending Rhodes crema swell timed to the 3D coffee cup dive sequence.
 */
export function playCupOpenAndDive(enabled: boolean): void {
  if (!enabled) return;
  runWithReadyAudio((ctx, bus) => {
    const now = ctx.currentTime;
    // Brass clasp snap + porcelain rim unseal
    playPorcelainSaucerTap(ctx, bus, now, 1.18);
    playPorcelainSaucerTap(ctx, bus, now + 0.14, 0.92);

    // Rising barista Fmaj9 -> C6/9 shimmer across the lid swing & dive
    const swell = [
      { hz: 261.63, delay: 0.08, dur: 1.25, gain: 0.09 },
      { hz: 349.23, delay: 0.22, dur: 1.35, gain: 0.11 },
      { hz: 440.0, delay: 0.38, dur: 1.4, gain: 0.105 },
      { hz: 523.25, delay: 0.56, dur: 1.3, gain: 0.1 },
      { hz: 659.25, delay: 0.85, dur: 1.2, gain: 0.095 },
      { hz: 783.99, delay: 1.22, dur: 1.1, gain: 0.085 },
      { hz: 880.0, delay: 1.55, dur: 1.05, gain: 0.075 },
    ];
    swell.forEach((n) => {
      playWarmRhodesNote(ctx, bus, n.hz, now + n.delay, n.dur, n.gain, true);
    });
  });
}

/**
 * Plays a gentle warm steamed milk pour hiss + porcelain tap + ascending Rhodes chord
 * synchronized to the Greenhouse logo latte art reveal.
 */
export function playLattePourSound(enabled: boolean): void {
  if (!enabled) return;
  runWithReadyAudio((ctx, bus) => {
    const now = ctx.currentTime;
    playPorcelainSaucerTap(ctx, bus, now + 0.04, 1.02);

    // Gentle filtered warm milk pour whisper
    const pourDur = 1.65;
    const sampleCount = Math.floor(ctx.sampleRate * pourDur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const channel = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < sampleCount; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.06 * white) / 1.06;
      channel[i] = last * 1.9;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(520, now + 0.45);
    band.frequency.exponentialRampToValueAtTime(1180, now + 1.35);
    band.frequency.exponentialRampToValueAtTime(480, now + 2.05);
    band.Q.setValueAtTime(0.85, now + 0.45);

    const pourGain = ctx.createGain();
    pourGain.gain.setValueAtTime(0.0001, now + 0.4);
    pourGain.gain.linearRampToValueAtTime(0.11, now + 0.72);
    pourGain.gain.setValueAtTime(0.095, now + 1.65);
    pourGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.08);

    noise.connect(band);
    band.connect(pourGain);
    pourGain.connect(bus.dryInput);
    noise.start(now + 0.4);
    noise.stop(now + 2.1);

    // Warm barista resolution chord as the Greenhouse logo settles
    const chord = [
      { hz: 349.23, delay: 1.85, dur: 1.5, gain: 0.08 },
      { hz: 440.0, delay: 2.05, dur: 1.45, gain: 0.085 },
      { hz: 523.25, delay: 2.28, dur: 1.4, gain: 0.08 },
      { hz: 659.25, delay: 2.52, dur: 1.35, gain: 0.075 },
    ];
    chord.forEach((n) => {
      playWarmRhodesNote(ctx, bus, n.hz, now + n.delay, n.dur, n.gain, true);
    });
  });
}

function scheduleAmbientBar(): void {
  if (!ambientActive || (typeof document !== 'undefined' && document.hidden)) {
    return;
  }

  runWithReadyAudio((ctx, bus) => {
    if (!ambientActive) return;
    const now = ctx.currentTime;
    const chord = AMBIENT_PROGRESSION[ambientBarIndex % AMBIENT_PROGRESSION.length];
    ambientBarIndex += 1;

    // Gentle breathing coffee-bar Rhodes swell (warm chords + subtle high kalimba glint)
    chord.forEach((freq, i) => {
      const onset = now + i * 0.09;
      const gain = i === 0 ? 0.052 : 0.04;
      playWarmRhodesNote(ctx, bus, freq, onset, 2.25, gain, true);
    });

    // Subtle upper acoustic sparkle mid-bar
    const sparkleFreq = chord[2 + (ambientBarIndex % 2)] * 1.5;
    playWarmRhodesNote(ctx, bus, sparkleFreq, now + 1.25, 0.85, 0.032, true);
  });
}

/**
 * Starts or stops the subtle engaging cafe acoustic groove when Sound On / Off is toggled.
 */
export function setCafeAmbienceActive(active: boolean): void {
  if (typeof window === 'undefined') return;

  if (!active) {
    ambientActive = false;
    if (ambientTimerId !== null) {
      window.clearInterval(ambientTimerId);
      ambientTimerId = null;
    }
    return;
  }

  if (ambientActive) return;
  ambientActive = true;
  ambientBarIndex = 0;

  // Immediate welcome chord + start 2.65s warm acoustic lounge cycle
  scheduleAmbientBar();
  ambientTimerId = window.setInterval(() => {
    scheduleAmbientBar();
  }, 2650);
}
