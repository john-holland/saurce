'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const { app } = require('../src/server.js');

function req(method, path, body) {
  return new Promise((resolve, reject) => {
    const srv = http.createServer(app);
    srv.listen(0, () => {
      const { port } = srv.address();
      const data = body ? JSON.stringify(body) : null;
      /** @type {Record<string, string>} */
      const headers = {};
      if (data) headers['Content-Type'] = 'application/json';
      const r = http.request(
        { hostname: '127.0.0.1', port, path, method, headers },
        (res) => {
          let raw = '';
          res.on('data', (c) => {
            raw += c;
          });
          res.on('end', () => {
            srv.close(() => resolve({ status: res.statusCode, json: JSON.parse(raw || '{}') }));
          });
        }
      );
      r.on('error', (e) => srv.close(() => reject(e)));
      if (data) r.write(data);
      r.end();
    });
  });
}

test('GET /health', async () => {
  const { status, json } = await req('GET', '/health');
  assert.equal(status, 200);
  assert.equal(json.service, 'saurce');
});

test('GET /tome/saurce-frontend', async () => {
  const { status, json } = await req('GET', '/tome/saurce-frontend');
  assert.equal(status, 200);
  assert.equal(json.service, 'saurce');
  assert.ok(Array.isArray(json.allowed_routes));
});

test('GET /lvm2/discover', async () => {
  const { status, json } = await req('GET', '/lvm2/discover');
  assert.equal(status, 200);
  assert.equal(json.service, 'saurce');
  assert.ok(Array.isArray(json.machines));
});

test('POST /cave/route commerce wallet balance', async () => {
  const { status, json } = await req('POST', '/cave/route', {
    schema_version: '2.0',
    route: 'saurce:commerce/wallet/balance',
    payload: { wallet_id: 'wallet_001' },
    trace_id: 'smoke-1',
    reply_mode: 'sync_http',
  });
  assert.equal(status, 200);
  assert.equal(json.ok, true);
  assert.ok(typeof json.balance === 'number');
});

test('POST /cave/route wallet hold apply', async () => {
  const { status, json } = await req('POST', '/cave/route', {
    schema_version: '2.0',
    route: 'saurce:wallet/hold/apply',
    payload: {
      wallet_id: 'wallet_001',
      item_id: 'item_smoke',
      lines: [
        {
          type: 'shipping_hold_deposit',
          amount_usd: 10,
          description: 'hold',
          fund_type: 'non_investable',
          hold_type: 'shipping',
        },
      ],
    },
    trace_id: 'smoke-hold',
    tenant: 'smoke',
    reply_mode: 'sync_http',
  });
  assert.equal(status, 200);
  assert.equal(json.ok, true);
});

test('POST /lvm/append', async () => {
  const { status, json } = await req('POST', '/lvm/append', {
    trace_id: 'lvm-smoke',
    events: [{ schema: 'lvm2.0', type: 'Smoke', ts: new Date().toISOString() }],
  });
  assert.equal(status, 200);
  assert.equal(json.ok, true);
});
