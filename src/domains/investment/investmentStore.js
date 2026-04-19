'use strict';

/** @type {Map<string, Map<string, { riskPercentage: number, antiCollateral: number, enabledAt: string }>>} */
const byTenant = new Map();

function tenantKey(tenant) {
  return String(tenant || '').trim() || 'default';
}

function setRiskMode(tenant, itemId, cfg) {
  const k = tenantKey(tenant);
  if (!byTenant.has(k)) byTenant.set(k, new Map());
  byTenant.get(k).set(itemId, cfg);
}

function getRiskMode(tenant, itemId) {
  const m = byTenant.get(tenantKey(tenant));
  return m ? m.get(itemId) : undefined;
}

function hasRiskMode(tenant, itemId) {
  return !!getRiskMode(tenant, itemId);
}

function resetForTests() {
  byTenant.clear();
}

module.exports = { setRiskMode, getRiskMode, hasRiskMode, resetForTests };
