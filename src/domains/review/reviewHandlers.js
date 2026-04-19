'use strict';

const store = require('./reviewStore');

/**
 * @param {{ structural: string, payload: Record<string, unknown>, traceId: string, tenant: string }} ctx
 */
function handleReview(ctx) {
  const { structural, payload, traceId, tenant } = ctx;

  if (structural === 'review/cabin/submit') {
    const review = store.submitCabin(tenant, payload);
    return { ok: true, service: 'saurce', review, trace_id: traceId };
  }

  if (structural === 'review/queue/list') {
    const queue = store.listQueue(tenant);
    return { ok: true, service: 'saurce', queue, trace_id: traceId };
  }

  if (structural === 'review/ticket/create') {
    const out = store.createTicket(tenant, payload);
    return { ok: true, service: 'saurce', ticket: out.ticket, queue_item: out.queue_item, trace_id: traceId };
  }

  return null;
}

module.exports = { handleReview };
