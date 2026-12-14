import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CURSOR_COLORS,
  getRelativeLuminance,
  parseCssColor,
  resolveCursorModeForRgb,
  resolveCursorModeFromBackgroundStack,
} from './cursorLuminance';

test('parseCssColor handles rgb, rgba, transparent, and CSS Color 4 syntax', () => {
  assert.deepEqual(parseCssColor('rgb(9, 59, 50)'), { r: 9, g: 59, b: 50, a: 1 });
  assert.deepEqual(parseCssColor('rgba(242, 239, 233, 0.95)'), { r: 242, g: 239, b: 233, a: 0.95 });
  assert.deepEqual(parseCssColor('rgb(255 202 40 / 80%)'), { r: 255, g: 202, b: 40, a: 0.8 });
  assert.equal(parseCssColor('transparent'), null);
  assert.equal(parseCssColor('rgba(0, 0, 0, 0)'), null);
});

test('resolveCursorModeForRgb switches to obsidian on light/yellow/white and gold on dark backgrounds', () => {
  // Light Warm Stone (#F2EFE9), Cream (#FAF8F4), Pure White (#FFFFFF), Bright Yellow (#FFCA28)
  assert.equal(resolveCursorModeForRgb(242, 239, 233), 'obsidian');
  assert.equal(resolveCursorModeForRgb(250, 248, 244), 'obsidian');
  assert.equal(resolveCursorModeForRgb(255, 255, 255), 'obsidian');
  assert.equal(resolveCursorModeForRgb(255, 202, 40), 'obsidian');

  // Dark Botanical Green (#093B32), Deep Slate (#07231D), Pure Black (#000000)
  assert.equal(resolveCursorModeForRgb(9, 59, 50), 'gold');
  assert.equal(resolveCursorModeForRgb(7, 35, 29), 'gold');
  assert.equal(resolveCursorModeForRgb(0, 0, 0), 'gold');

  assert.equal(CURSOR_COLORS.obsidian, '#121212');
  assert.equal(CURSOR_COLORS.gold, '#FFCA28');
  assert.ok(getRelativeLuminance(255, 255, 255) > 0.99);
  assert.ok(getRelativeLuminance(9, 59, 50) < 0.05);
});

test('resolveCursorModeFromBackgroundStack composites translucent overlays accurately', () => {
  // Semi-transparent white glass over deep botanical green remains dark -> gold
  assert.equal(
    resolveCursorModeFromBackgroundStack(['rgba(255, 255, 255, 0.08)', 'rgb(9, 59, 50)']),
    'gold'
  );
  // Translucent dark tint over warm stone remains light -> obsidian
  assert.equal(
    resolveCursorModeFromBackgroundStack(['rgba(9, 59, 50, 0.1)', 'rgb(242, 239, 233)']),
    'obsidian'
  );
  // Fully transparent layers fall back to Warm Stone -> obsidian
  assert.equal(resolveCursorModeFromBackgroundStack(['transparent', 'rgba(0, 0, 0, 0)']), 'obsidian');
});
