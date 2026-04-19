'use strict';

/**
 * @param {{ structural: string, payload: Record<string, unknown>, traceId: string }} ctx
 */
function handleCrypto(ctx) {
  const { structural, payload, traceId } = ctx;

  if (structural === 'crypto/portfolio/snapshot') {
    return {
      ok: true,
      user_id: payload.user_id,
      wallet_id: payload.wallet_id,
      positions: [],
      risk_flags: { elevated_volatility: false },
      as_of: new Date().toISOString(),
      trace_id: traceId,
    };
  }

  return null;
}

module.exports = { handleCrypto };
