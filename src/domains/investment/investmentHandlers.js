'use strict';

const invStore = require('./investmentStore');
const walletStore = require('../wallet/walletStore');
const { validateInvestmentEnableMath } = require('../../cave/pythonWalletMath');

/**
 * @param {{ structural: string, payload: Record<string, unknown>, traceId: string, tenant: string }} ctx
 */
function handleInvestment(ctx) {
  const { structural, payload, traceId, tenant } = ctx;

  if (structural === 'investment/eligibility/evaluate') {
    const itemId = String(payload.item_id || '');
    const holdType = String(payload.hold_type || '');
    const shippingItemStatus = String(payload.shipping_item_status || '');
    const riskyMode =
      invStore.hasRiskMode(tenant, itemId) ||
      payload.risky_mode_enabled === true ||
      payload.risky_mode_enabled === 'true';

    if (holdType === 'shipping_2x' || holdType === 'shipping') {
      return {
        ok: true,
        service: 'saurce',
        hold_type: holdType,
        is_eligible: riskyMode,
        reason: riskyMode
          ? 'Risky investment mode enabled'
          : 'Shipping holds reserved for round-trip shipping',
        requirements: riskyMode
          ? ['Anti-collateral deposited', 'Investment robots active']
          : ['Enable risky investment mode', 'Deposit anti-collateral'],
        trace_id: traceId,
      };
    }
    if (holdType === 'additional') {
      return {
        ok: true,
        service: 'saurce',
        hold_type: holdType,
        is_eligible: true,
        reason: 'Additional holds (3rd x) are immediately investable',
        requirements: [],
        trace_id: traceId,
      };
    }
    if (holdType === 'insurance') {
      const isShipped = shippingItemStatus === 'shipped' || shippingItemStatus === 'delivered';
      return {
        ok: true,
        service: 'saurce',
        hold_type: holdType,
        is_eligible: isShipped,
        reason: isShipped
          ? 'Item has shipped - insurance hold now investable'
          : 'Insurance holds investable only after item ships',
        requirements: isShipped ? [] : ['Wait for item to ship'],
        trace_id: traceId,
      };
    }
    return {
      ok: true,
      service: 'saurce',
      hold_type: holdType,
      is_eligible: false,
      reason: 'Unknown hold type',
      requirements: ['Valid hold type required'],
      trace_id: traceId,
    };
  }

  if (structural === 'investment/mode/enable') {
    const itemId = String(payload.item_id || '');
    const walletId = String(payload.wallet_id || 'wallet_001');
    const riskPercentage = Number(payload.risk_percentage);
    const antiCollateral = Number(payload.anti_collateral);
    if (!itemId) return { ok: false, error: 'missing_item_id', trace_id: traceId };
    if (riskPercentage < 0 || riskPercentage > 100) {
      return { ok: false, error: 'invalid_risk_percentage', trace_id: traceId };
    }
    const riskBoundaryError = Number(payload.risk_boundary_error || 0.15);
    const math = validateInvestmentEnableMath(payload);
    if (!math.ok) {
      return {
        ok: false,
        error: math.error,
        ...(math.expected != null ? { expected: math.expected } : {}),
        trace_id: traceId,
      };
    }
    const amountAtRisk = math.amount_at_risk;
    const debit = walletStore.debit(
      tenant,
      walletId,
      antiCollateral,
      `Anti-investment collateral for risky mode (${riskPercentage}%)`,
      itemId,
      'anti_investment_collateral'
    );
    if (!debit.ok) return { ...debit, trace_id: traceId };
    invStore.setRiskMode(tenant, itemId, {
      riskPercentage,
      antiCollateral,
      enabledAt: new Date().toISOString(),
    });
    return {
      ok: true,
      service: 'saurce',
      item_id: itemId,
      risk_percentage: riskPercentage,
      anti_collateral: antiCollateral,
      amount_at_risk: amountAtRisk,
      risk_boundary_error: riskBoundaryError,
      wallet: debit.wallet,
      trace_id: traceId,
    };
  }

  return null;
}

module.exports = { handleInvestment };
