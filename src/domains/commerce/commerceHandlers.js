'use strict';

const store = require('../wallet/walletStore');

/**
 * @param {{ structural: string, payload: Record<string, unknown>, traceId: string, tenant: string }} ctx
 */
function handleCommerce(ctx) {
  const { structural, payload, traceId, tenant } = ctx;

  if (structural === 'commerce/wallet/balance') {
    const walletId = String(payload.wallet_id || '');
    const w = store.getWallet(tenant, walletId);
    const balance = w ? w.balance : 0;
    return {
      ok: true,
      wallet_id: walletId,
      balance,
      advertised_balance: balance,
      currency: 'USD',
      trace_id: traceId,
    };
  }

  return null;
}

module.exports = { handleCommerce };
