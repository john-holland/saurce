'use strict';

/**
 * @param {string} route full route e.g. saurce:commerce/wallet/balance
 * @returns {{ structural: string, explicitService: string | null }}
 */
function parseRoute(route) {
  const r = String(route || '');
  const idx = r.indexOf(':');
  if (idx > 0) {
    const prefix = r.slice(0, idx).toLowerCase();
    return { explicitService: prefix, structural: r.slice(idx + 1) };
  }
  return { explicitService: 'saurce', structural: r };
}

module.exports = { parseRoute };
