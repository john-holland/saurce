'use strict';

/** @typedef {{ id: string, cabinId: string, reviewerId: string, reviewerName: string, rating: number, title: string, content: string, createdAt: string, status: string }} CabinReviewRow */

/** @typedef {{ id: string, reviewId: string, cabinId: string, priority: string, status: string, reason: string, createdAt: string }} TicketRow */

/** @typedef {{ ticketId: string, priority: number, createdAt: string, category: string, severity: string }} QueueRow */

/** @type {Map<string, { reviews: CabinReviewRow[], tickets: TicketRow[], queue: QueueRow[] }>} */
const byTenant = new Map();

function bucket(tenant) {
  const k = String(tenant || '').trim() || 'default';
  if (!byTenant.has(k)) {
    byTenant.set(k, { reviews: [], tickets: [], queue: [] });
  }
  return byTenant.get(k);
}

/**
 * @param {string} tenant
 * @param {Record<string, unknown>} payload
 */
function submitCabin(tenant, payload) {
  const b = bucket(tenant);
  const id = `review_${Date.now()}`;
  const review = {
    id,
    cabinId: String(payload.cabin_id || ''),
    reviewerId: String(payload.reviewer_id || ''),
    reviewerName: String(payload.reviewer_name || ''),
    rating: Number(payload.rating || 0),
    title: String(payload.title || ''),
    content: String(payload.content || ''),
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
  b.reviews.unshift(review);
  return review;
}

/**
 * @param {string} tenant
 */
function listQueue(tenant) {
  return bucket(tenant).queue;
}

/**
 * @param {string} tenant
 * @param {Record<string, unknown>} payload
 */
function createTicket(tenant, payload) {
  const b = bucket(tenant);
  const id = `ticket_${Date.now()}`;
  const ticket = {
    id,
    reviewId: String(payload.review_id || ''),
    cabinId: String(payload.cabin_id || ''),
    priority: String(payload.priority || 'medium'),
    status: 'open',
    reason: String(payload.reason || ''),
    createdAt: new Date().toISOString(),
  };
  b.tickets.unshift(ticket);
  const q = {
    ticketId: id,
    priority: payload.priority === 'critical' ? 1 : 3,
    createdAt: ticket.createdAt,
    category: String(payload.category || 'general'),
    severity: String(payload.severity || 'medium'),
  };
  b.queue.push(q);
  b.queue.sort((a, b2) => a.priority - b2.priority);
  return { ticket, queue_item: q };
}

function resetForTests() {
  byTenant.clear();
}

module.exports = { submitCabin, listQueue, createTicket, resetForTests };
