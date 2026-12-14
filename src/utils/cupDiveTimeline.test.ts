import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateCupDivePose, shouldBypassCupIntro } from './cupDiveTimeline';

test('cup dive timeline starts sealed in idle phase at progress 0', () => {
  const pose = evaluateCupDivePose(0);
  assert.equal(pose.phase, 'idle');
  assert.equal(pose.lidLift, 0);
  assert.equal(pose.lidAngleRad, 0);
  assert.equal(pose.latchAngleRad, 0);
  assert.equal(pose.portalFadeOut, 0);
  assert.ok(pose.cameraPos[2] > 4, 'camera starts in front of the coffee cup');
});

test('cup lid swings open past 90 degrees before camera plunges into the cup', () => {
  const openingEnd = evaluateCupDivePose(0.42);
  assert.equal(openingEnd.phase, 'opening');
  assert.ok(openingEnd.lidAngleRad < -Math.PI * 0.55, 'lid swings clear past 90 degrees');
  assert.ok(openingEnd.aromaBloom > 0.75, 'golden crema aroma bloom activates on open');
  assert.equal(openingEnd.portalFadeOut, 0);
});

test('diving phase arcs overhead and descends straight inside the cup rim with FOV expansion', () => {
  const overhead = evaluateCupDivePose(0.62);
  const plunge = evaluateCupDivePose(0.95);

  assert.equal(overhead.phase, 'diving');
  assert.ok(overhead.cameraPos[1] > 3.2, 'camera rises high over the rim at midpoint');
  assert.ok(Math.abs(overhead.cameraPos[2]) < 0.5, 'camera centers horizontally over cup opening');

  assert.ok(plunge.cameraPos[1] < 0.7, 'camera descends deep inside cup wall');
  assert.ok(plunge.cameraFovDelta > 20, 'camera FOV widens dynamically during dive');
  assert.ok(plunge.portalFadeOut > 0.2, 'portal begins smooth crossfade inside cup');
});

test('complete phase reaches full portal fadeout at progress >= 1', () => {
  const end = evaluateCupDivePose(1);
  assert.equal(end.phase, 'complete');
  assert.equal(end.portalFadeOut, 1);
});

test('shouldBypassCupIntro honors autostart=1 and prefers-reduced-motion', () => {
  assert.equal(shouldBypassCupIntro('?autostart=1', false), true);
  assert.equal(shouldBypassCupIntro('', true), true);
  assert.equal(shouldBypassCupIntro('?chapter=04', false), false);
});
