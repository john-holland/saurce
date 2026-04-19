'use strict';

/** @typedef {{ id: string, name: string, balance: number, linkedAccount: string, accountType: string, currency: string, lastUpdated: string, createdAt: string, isActive: boolean }} WalletRow */

/** @typedef {{ id: string, walletId: string, type: string, amount: number, description: string, itemId?: string, timestamp: string, status: string, fundType?: string, holdType?: string }} TxRow */

/** @type {Map<string, { wallets: Map<string, WalletRow>, txs: TxRow[] }>} */
const byTenant = new Map();

function tenantKey(tenant) {
  const t = String(tenant || '').trim();
  return t || 'default';
}

function ensureTenant(tenant) {
  const k = tenantKey(tenant);
  if (!byTenant.has(k)) {
    const wallets = new Map();
    const now = new Date().toISOString();
    wallets.set('wallet_001', {
      id: 'wallet_001',
      name: 'Primary Dropshipping Wallet',
      balance: 50000,
      linkedAccount: 'seller@dropship.com',
      accountType: 'amazon_business',
      currency: 'USD',
      lastUpdated: now,
      createdAt: now,
      isActive: true,
    });
    wallets.set('wallet_002', {
      id: 'wallet_002',
      name: 'Owner Partner Wallet',
      balance: 1_000_000,
      linkedAccount: 'owner@business.amazon.com',
      accountType: 'amazon_business',
      currency: 'USD',
      lastUpdated: now,
      createdAt: now,
      isActive: true,
    });
    byTenant.set(k, { wallets, txs: [] });
  }
  return byTenant.get(k);
}

/**
 * @param {string} tenant
 * @returns {WalletRow[]}
 */
function listWallets(tenant) {
  const { wallets } = ensureTenant(tenant);
  return [...wallets.values()];
}

/**
 * @param {string} tenant
 * @param {string} walletId
 * @returns {WalletRow | undefined}
 */
function getWallet(tenant, walletId) {
  const { wallets } = ensureTenant(tenant);
  return wallets.get(walletId);
}

/**
 * @param {string} tenant
 * @param {string} walletId
 * @returns {TxRow[]}
 */
function listTransactions(tenant, walletId) {
  const { txs } = ensureTenant(tenant);
  return txs.filter((t) => t.walletId === walletId).sort((a, b) => (a.timestamp < b.timestamp ? 1 : -1));
}

/**
 * @param {string} tenant
 * @param {string} walletId
 * @param {string} itemId
 * @param {Array<{ type: string, amount_usd: number, description: string, fund_type?: string, hold_type?: string }>} lines
 * @returns {{ ok: true, wallet: WalletRow, transactions: TxRow[] } | { ok: false, error: string }}
 */
function applyHold(tenant, walletId, itemId, lines) {
  const row = ensureTenant(tenant);
  const w = row.wallets.get(walletId);
  if (!w) return { ok: false, error: 'wallet_not_found' };
  const total = lines.reduce((s, l) => s + Math.abs(Number(l.amount_usd) || 0), 0);
  if (w.balance < total) {
    return { ok: false, error: 'insufficient_funds', required: total, available: w.balance };
  }
  w.balance -= total;
  w.lastUpdated = new Date().toISOString();
  row.wallets.set(walletId, w);
  const added = [];
  for (const line of lines) {
    const amt = Number(line.amount_usd);
    const tx = {
      id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
      walletId,
      type: String(line.type || 'hold_line'),
      amount: amt,
      description: String(line.description || ''),
      itemId: itemId || undefined,
      timestamp: new Date().toISOString(),
      status: 'completed',
      fundType: line.fund_type || undefined,
      holdType: line.hold_type || undefined,
    };
    row.txs.push(tx);
    added.push(tx);
  }
  return { ok: true, wallet: w, transactions: added };
}

/**
 * @param {string} tenant
 * @param {string} walletId
 * @param {number} amount
 * @param {string} description
 * @param {string} [itemId]
 * @param {string} [type]
 */
function debit(tenant, walletId, amount, description, itemId, type = 'debit') {
  const row = ensureTenant(tenant);
  const w = row.wallets.get(walletId);
  if (!w) return { ok: false, error: 'wallet_not_found' };
  const n = Number(amount);
  if (n <= 0) return { ok: false, error: 'invalid_amount' };
  if (w.balance < n) return { ok: false, error: 'insufficient_funds', required: n, available: w.balance };
  w.balance -= n;
  w.lastUpdated = new Date().toISOString();
  row.wallets.set(walletId, w);
  const tx = {
    id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
    walletId,
    type,
    amount: n,
    description,
    itemId,
    timestamp: new Date().toISOString(),
    status: 'completed',
    fundType: 'non_investable',
  };
  row.txs.push(tx);
  return { ok: true, wallet: w, transaction: tx };
}

function resetForTests() {
  byTenant.clear();
}

module.exports = {
  tenantKey,
  listWallets,
  getWallet,
  listTransactions,
  applyHold,
  debit,
  resetForTests,
};
