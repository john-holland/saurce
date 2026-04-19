'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { getLvmEventNamesForStructuralRoute, structuralToTomeRef, reloadTomes, buildStructuralRouteIndex } = require('../src/tome/domainTomeLoader');
const { MUTATING_STRUCTURAL } = require('../src/lvm/caveRouteHooks');

test('structural index covers saurce mutating routes', () => {
  reloadTomes();
  const idx = buildStructuralRouteIndex();
  for (const s of MUTATING_STRUCTURAL) {
    assert.ok(idx.has(s), `missing: ${s}`);
    const names = getLvmEventNamesForStructuralRoute(s);
    assert.ok(names.length > 0, s);
  }
  assert.ok(structuralToTomeRef('wallet/hold/apply'));
});
