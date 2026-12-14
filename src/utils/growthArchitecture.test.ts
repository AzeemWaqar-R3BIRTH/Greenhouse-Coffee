import test from 'node:test';
import assert from 'node:assert/strict';
import { CORE_SERVICES } from '../data/greenhouseData';
import {
  ARCHITECTURE_TIERS,
  buildActiveConnectionEdges,
  buildBezierConduitPath,
  computePresetDefaultService,
  getEdgeEndpoint,
  isServiceInPreset,
} from './growthArchitecture';

test('architecture tiers partition all 8 core services cleanly with zero overlap', () => {
  const flatIds = ARCHITECTURE_TIERS.flatMap((tier) => tier.serviceIds);
  assert.equal(flatIds.length, 8);
  assert.equal(new Set(flatIds).size, 8);
  for (const svc of CORE_SERVICES) {
    assert.ok(flatIds.includes(svc.id), `Missing ${svc.id} from architecture tiers`);
  }
});

test('preset helpers filter and retain valid selected service IDs', () => {
  assert.equal(computePresetDefaultService('search', 'reels'), 'seo_local_seo');
  assert.equal(computePresetDefaultService('search', 'website_support'), 'website_support');
  assert.equal(computePresetDefaultService('creative', 'performance_marketing'), 'performance_marketing');
  assert.equal(isServiceInPreset('creative', 'reels'), true);
  assert.equal(isServiceInPreset('creative', 'ai_seo_geo'), false);
});

test('connection edges and bezier conduit paths generate valid non empty geometry', () => {
  const edges = buildActiveConnectionEdges(CORE_SERVICES, 'performance_marketing');
  assert.equal(edges.length, 3);
  assert.deepEqual(
    edges.map((e) => e.to),
    ['reels', 'website_support', 'analytics_reporting']
  );

  const crossColPath = buildBezierConduitPath({ x: 162, y: 455 }, { x: 838, y: 175 });
  assert.ok(crossColPath.startsWith('M 162 455 C'));

  const sameColPath = buildBezierConduitPath({ x: 162, y: 175 }, { x: 162, y: 315 });
  assert.ok(sameColPath.startsWith('M 162 175 Q'));

  const col1Box = { left: 20, right: 320, centerY: 160 };
  const col3Box = { left: 720, right: 1020, centerY: 300 };
  const edgePath = buildBezierConduitPath(col1Box, col3Box);
  assert.ok(edgePath.startsWith('M 320 160 C'));
  assert.deepEqual(getEdgeEndpoint(col1Box, col3Box), { x: 720, y: 300 });
});
