import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateLatteArtPose,
  evaluateLatteExitPose,
  evaluateLatteReadyPose,
  shouldBypassLatteIntro,
} from './latteArtTimeline';

test('latte art intro waits in ready phase with steaming espresso until user initiates pour', () => {
  const ready = evaluateLatteReadyPose();
  assert.equal(ready.phase, 'ready');
  assert.equal(ready.progress, 0);
  assert.equal(ready.streamFlow, 0);
  assert.equal(ready.milkPoolRadius, 0);
  assert.equal(ready.logoReveal, 0);
  assert.equal(ready.pitcherPresence, 0);
  assert.ok(ready.steamIntensity > 0.3, 'warm espresso steam gently rises while waiting');
  assert.equal(/[-_–—]/.test(ready.statusLabel), false, `Found forbidden dash in "${ready.statusLabel}"`);
});

test('latte art intro starts in settling phase with espresso crema and zero milk pour', () => {
  const start = evaluateLatteArtPose(0);
  assert.equal(start.phase, 'settling');
  assert.equal(start.streamFlow, 0);
  assert.equal(start.milkPoolRadius, 0);
  assert.equal(start.logoReveal, 0);
  assert.equal(start.enterUiOpacity, 0);
  assert.ok(start.cameraPos[2] > 1.0, 'camera begins from subtle elevated hero angle');
});

test('pouring phase engages pitcher, milk stream, ripples, and expanding microfoam pool', () => {
  const pour = evaluateLatteArtPose(0.3);
  assert.equal(pour.phase, 'pouring');
  assert.ok(pour.pitcherPresence > 0.9, 'pitcher is smoothly in frame during pour');
  assert.ok(pour.streamFlow > 0.9, 'silky milk stream flows steadily');
  assert.ok(pour.milkPoolRadius > 0.4, 'microfoam pool expands across espresso surface');
  assert.ok(pour.rippleEnergy > 0.7, 'concentric ripples radiate from pour impact');
  assert.ok(pour.pitcherTiltZ > 0.5, 'pitcher tilts sharply toward cup center');
});

test('etching phase clears pitcher out of frame while revealing the Greenhouse logo', () => {
  const etch = evaluateLatteArtPose(0.65);
  assert.equal(etch.phase, 'etching');
  assert.equal(etch.streamFlow, 0, 'milk stream cuts off cleanly before logo finishes');
  assert.equal(etch.pitcherPresence, 0, 'pitcher lifts cleanly out of camera view');
  assert.ok(etch.logoReveal > 0.4 && etch.logoReveal < 0.98, 'logo etches smoothly mid phase');
  assert.ok(etch.milkPoolRadius > 0.95, 'creamy foam canvas fills inside crema ring');
});

test('reveal phase finishes logo sharp, flat swirl, top-down framing, and shows Enter CTA', () => {
  const end = evaluateLatteArtPose(1);
  assert.equal(end.phase, 'reveal');
  assert.equal(end.logoReveal, 1);
  assert.equal(end.logoSwirl, 0, 'logo distortion settles completely flat and razor sharp');
  assert.equal(end.enterUiOpacity, 1);
  assert.ok(end.cameraPos[1] > 4.2, 'camera hovers overhead looking straight into cup');
  assert.ok(Math.abs(end.cameraPos[2]) < 0.5, 'camera centers tightly over latte art');
});

test('exit pose smoothly dives into the cup and reaches full portal fadeout', () => {
  const start = evaluateLatteExitPose(0);
  const end = evaluateLatteExitPose(1);
  assert.equal(start.portalFadeOut, 0);
  assert.ok(end.cameraPos[1] < start.cameraPos[1], 'camera descends toward latte surface');
  assert.equal(end.portalFadeOut, 1);
});

test('shouldBypassLatteIntro honors autostart=1 and prefers-reduced-motion', () => {
  assert.equal(shouldBypassLatteIntro('?autostart=1', false), true);
  assert.equal(shouldBypassLatteIntro('', true), true);
  assert.equal(shouldBypassLatteIntro('?chapter=02', false), false);
});

test('all latte art intro status labels obey zero hyphen, underscore, and dash rule', () => {
  for (const p of [0, 0.25, 0.65, 1]) {
    const label = evaluateLatteArtPose(p).statusLabel;
    assert.equal(/[-_–—]/.test(label), false, `Found forbidden dash in "${label}"`);
  }
});
