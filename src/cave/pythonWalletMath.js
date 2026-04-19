'use strict';

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

function defaultScriptPath() {
  const envPath = process.env.SAURCE_WALLET_MATH_SCRIPT;
  if (envPath && fs.existsSync(envPath)) return envPath;
  const sibling = path.join(__dirname, '../../../inventory/backend/python-apis/wallet-ledger/wallet_math.py');
  if (fs.existsSync(sibling)) return sibling;
  return null;
}

/**
 * @param {Record<string, unknown>} payload investment/mode/enable payload subset
 * @returns {{ ok: true, expected: number, amount_at_risk: number } | { ok: false, error: string, expected?: number }}
 */
function validateInvestmentEnableMath(payload) {
  const shippingHold2x = Number(payload.shipping_hold_2x_hint || 0);
  const riskPercentage = Number(payload.risk_percentage);
  const riskBoundaryError = Number(payload.risk_boundary_error || 0.15);
  const antiCollateral = Number(payload.anti_collateral);

  const script = defaultScriptPath();
  const py = process.env.SAURCE_WALLET_MATH_PYTHON || 'python3';
  if (!script) {
    return legacyJsCheck(shippingHold2x, riskPercentage, riskBoundaryError, antiCollateral);
  }
  const stdin = JSON.stringify({
    op: 'investment_enable_check',
    shipping_hold_2x: String(shippingHold2x),
    risk_percentage: String(riskPercentage),
    risk_boundary_error: String(riskBoundaryError),
    anti_collateral: String(antiCollateral),
  });
  const r = spawnSync(py, [script], {
    input: stdin,
    encoding: 'utf-8',
    maxBuffer: 1024 * 1024,
    timeout: 8000,
  });
  if (r.error || r.status !== 0) {
    return legacyJsCheck(shippingHold2x, riskPercentage, riskBoundaryError, antiCollateral);
  }
  try {
    const out = JSON.parse(r.stdout || '{}');
    if (!out.ok) {
      return {
        ok: false,
        error: String(out.error || 'math_failed'),
        expected: out.expected != null ? Number(out.expected) : undefined,
      };
    }
    return {
      ok: true,
      expected: Number(out.expected),
      amount_at_risk: Number(out.amount_at_risk),
    };
  } catch {
    return legacyJsCheck(shippingHold2x, riskPercentage, riskBoundaryError, antiCollateral);
  }
}

function legacyJsCheck(shippingHold2x, riskPercentage, riskBoundaryError, antiCollateral) {
  const amountAtRisk = (shippingHold2x * riskPercentage) / 100;
  const expectedAnti = amountAtRisk * riskBoundaryError;
  if (Math.abs(antiCollateral - expectedAnti) > 0.02) {
    return { ok: false, error: 'anti_collateral_mismatch', expected: expectedAnti };
  }
  return { ok: true, expected: expectedAnti, amount_at_risk: amountAtRisk };
}

module.exports = { validateInvestmentEnableMath, defaultScriptPath };
