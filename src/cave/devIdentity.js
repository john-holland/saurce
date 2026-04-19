'use strict';

/**
 * Dev-only: fill tenant when absent so standalone saurce works without Inventory.
 * Enable with SAURCE_DEV_MOCK_USER=1 — never use in production.
 * @param {Record<string, unknown>} body
 * @returns {Record<string, unknown>}
 */
function applyDevMockEnvelope(body) {
  if (process.env.SAURCE_DEV_MOCK_USER !== '1') return body;
  const out = { ...body };
  if (out.tenant == null || out.tenant === '') {
    out.tenant = 'dev';
  }
  return out;
}

module.exports = { applyDevMockEnvelope };
