import test from 'node:test';
import assert from 'node:assert/strict';
import {
  evaluateLatteArtPose,
  evaluateLatteExitPose,
  evaluateLatteReadyPose,
  shouldBypassLatteIntro,
} from './latteArtTimeline';

test('latte art intro waits in ready phase from low side angle until user initiates pour', () => {
  const ready = evaluateLatteReadyPose();
  assert.equal(ready.phase, 'ready');
  assert.equal(ready.progress, 0);
  assert.equal(ready.streamFlow, 0);
  assert.equal(ready.milkPoolRadius, 0);
  assert.equal(ready.logoReveal, 0);
  assert.equal(ready.heartReveal, 0);
  assert.equal(ready.drawThrough, 0);
  assert.equal(ready.pitcherPresence, 0);
  assert.ok(ready.cameraPos[1] < 2.6, 'ready camera begins low across the cafe counter, not top down');
  assert.ok(ready.cameraPos[2] > 5.0, 'ready camera views cup from a dramatic 3/4 front side distance');
  assert.ok(ready.steamIntensity > 0.5, 'warm espresso steam gently rises while waiting');
  assert.equal(/[-_–—]/.test(ready.statusLabel), false, `Found forbidden dash in "${ready.statusLabel}"`);
});

test('latte art intro starts in settling phase rising from low angle with zero milk pour', () => {
  const start = evaluateLatteArtPose(0);
  assert.equal(start.phase, 'settling');
  assert.equal(start.streamFlow, 0);
  assert.equal(start.milkPoolRadius, 0);
  assert.equal(start.logoReveal, 0);
  assert.equal(start.enterUiOpacity, 0);
  assert.ok(start.cameraPos[1] < 2.6 && start.cameraPos[2] > 5.0, 'pour begins from matching low angle');
});

test('pouring phase paints rosetta leaves simultaneously underneath the live milk stream', () => {
  const start = evaluateLatteArtPose(0);
  const pour = evaluateLatteArtPose(0.42);
  assert.equal(pour.phase, 'pouring');
  assert.ok(pour.cameraPos[1] > start.cameraPos[1] + 2.0, 'camera rises smoothly toward overhead during pour');
  assert.ok(pour.cameraPos[2] < start.cameraPos[2] - 2.0, 'camera pans forward closer to the cup during pour');
  assert.ok(pour.pitcherPresence > 0.9, 'pitcher is smoothly in frame during pour');
  assert.ok(pour.streamFlow > 0.95, 'silky milk stream flows steadily while leaves form');
  assert.ok(pour.logoReveal > 0.45 && pour.logoReveal < 0.65, 'rosetta leaves draw live in sync with stream');
  assert.ok(pour.milkPoolRadius > 0.95, 'tulip foundation wings finish early under stream');
  assert.ok(pour.rippleEnergy > 0.8, 'concentric ripples radiate from live pour impact');
});

test('etching phase keeps milk stream flowing while pulling the continuous center spine cut', () => {
  const etch = evaluateLatteArtPose(0.71);
  assert.equal(etch.phase, 'etching');
  assert.ok(etch.streamFlow > 0.9, 'milk stream stays on continuously while cutting center spine');
  assert.ok(etch.pitcherPresence > 0.9, 'pitcher remains in frame drawing the center stroke');
  assert.equal(etch.logoReveal, 1, 'all 6 rosetta leaf pairs are already complete before spine cut');
  assert.equal(etch.heartReveal, 1, 'crowning heart blooms live right before pull-through');
  assert.ok(etch.drawThrough > 0.3 && etch.drawThrough < 0.7, 'center spine slices live behind stream');
});

test('reveal phase finishes ZERO ghost drawing after stream shuts off and centers top-down', () => {
  const end = evaluateLatteArtPose(1);
  assert.equal(end.phase, 'reveal');
  assert.equal(end.streamFlow, 0, 'milk stream cuts off cleanly once art is finished');
  assert.equal(end.logoReveal, 1);
  assert.equal(end.heartReveal, 1);
  assert.equal(end.drawThrough, 1);
  assert.equal(end.logoSwirl, 0, 'fluid swirl settles completely calm and balanced');
  assert.equal(end.enterUiOpacity, 1);
  assert.ok(end.cameraPos[1] > 6.5, 'camera settles high overhead looking straight into cup');
  assert.ok(Math.abs(end.cameraPos[2]) < 0.6, 'camera centers tightly over finished latte art');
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
  for (const p of [0, 0.35, 0.71, 1]) {
    const label = evaluateLatteArtPose(p).statusLabel;
    assert.equal(/[-_–—]/.test(label), false, `Found forbidden dash in "${label}"`);
  }
});
