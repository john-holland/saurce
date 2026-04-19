'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const { validateInvestmentEnableMath } = require('../src/cave/pythonWalletMath');

test('validateInvestmentEnableMath accepts aligned anti-collateral', () => {
  const r = validateInvestmentEnableMath({
    shipping_hold_2x_hint: 100,
    risk_percentage: 50,
    risk_boundary_error: 0.15,
    anti_collateral: 7.5,
  });
  assert.equal(r.ok, true);
});

test('validateInvestmentEnableMath rejects mismatch', () => {
  const r = validateInvestmentEnableMath({
    shipping_hold_2x_hint: 100,
    risk_percentage: 50,
    risk_boundary_error: 0.15,
    anti_collateral: 1,
  });
  assert.equal(r.ok, false);
  assert.equal(r.error, 'anti_collateral_mismatch');
});

test('wallet_math.py stdin contract', () => {
  const py = path.join(__dirname, '../../inventory/backend/python-apis/wallet-ledger/wallet_math.py');
  if (!fs.existsSync(py)) return;
  const stdin = JSON.stringify({
    op: 'investment_enable_check',
    shipping_hold_2x: '100',
    risk_percentage: '50',
    risk_boundary_error: '0.15',
    anti_collateral: '7.5',
  });
  const r = spawnSync(process.env.SAURCE_WALLET_MATH_PYTHON || 'python3', [py], {
    input: stdin,
    encoding: 'utf-8',
  });
  assert.equal(r.status, 0);
  const out = JSON.parse(r.stdout || '{}');
  assert.equal(out.ok, true);
});
