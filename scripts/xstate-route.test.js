'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { handleCaveRoute } = require('../src/cave/router');

test('wallet balance via XState interpreter', () => {
  const out = handleCaveRoute({
    schema_version: '2.0',
    route: 'saurce:wallet/balance',
    payload: {},
    trace_id: 'unit-wb',
    reply_mode: 'sync_http',
  });
  assert.equal(out.ok, true);
  assert.equal(out.service, 'saurce');
});

test('unknown route under wallet prefix does not fall through to other domains', () => {
  const out = handleCaveRoute({
    schema_version: '2.0',
    route: 'saurce:wallet/not-a-real-route',
    payload: {},
    trace_id: 'unit-x',
  });
  assert.equal(out.ok, false);
  assert.equal(out.error, 'unknown_route');
});

test('commerce wallet balance still resolves', () => {
  const out = handleCaveRoute({
    schema_version: '2.0',
    route: 'saurce:commerce/wallet/balance',
    payload: { wallet_id: 'wallet_001' },
    trace_id: 'unit-cw',
  });
  assert.equal(out.ok, true);
});
