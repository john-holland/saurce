'use strict';

const store = require('./walletStore');

/**
 * @param {{ structural: string, route: string, payload: Record<string, unknown>, traceId: string, tenant: string }} ctx
 */
function handleWallet(ctx) {
  const { structural, payload, traceId, tenant } = ctx;

  if (structural === 'wallet/balance') {
    return {
      ok: true,
      service: 'saurce',
      echoed_route: ctx.route || 'saurce:wallet/balance',
      trace_id: traceId,
    };
  }

  if (structural === 'wallet/list') {
    const wallets = store.listWallets(tenant);
    return { ok: true, service: 'saurce', wallets, trace_id: traceId };
  }

  if (structural === 'wallet/get') {
    const walletId = String(payload.wallet_id || '');
    const w = store.getWallet(tenant, walletId);
    if (!w) return { ok: false, error: 'wallet_not_found', trace_id: traceId };
    return { ok: true, service: 'saurce', wallet: w, trace_id: traceId };
  }

  if (structural === 'wallet/transactions/list') {
    const walletId = String(payload.wallet_id || '');
    const txs = store.listTransactions(tenant, walletId);
    return { ok: true, service: 'saurce', transactions: txs, trace_id: traceId };
  }

  if (structural === 'wallet/hold/apply') {
    const walletId = String(payload.wallet_id || 'wallet_001');
    const itemId = String(payload.item_id || '');
    const lines = Array.isArray(payload.lines) ? payload.lines : [];
    if (!itemId) return { ok: false, error: 'missing_item_id', trace_id: traceId };
    if (!lines.length) return { ok: false, error: 'missing_lines', trace_id: traceId };
    const out = store.applyHold(tenant, walletId, itemId, lines);
    if (!out.ok) return { ...out, trace_id: traceId };
    return { ok: true, service: 'saurce', wallet: out.wallet, transactions: out.transactions, trace_id: traceId };
  }

  return null;
}

module.exports = { handleWallet };
