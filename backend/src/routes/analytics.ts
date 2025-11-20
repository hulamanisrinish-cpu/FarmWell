import { FastifyInstance } from 'fastify';
import { requireAuth } from '../middleware/auth';
import { db } from '../store/memory';

export default async function analyticsRoutes(app: FastifyInstance) {
  app.post('/analytics', { preHandler: requireAuth, schema: { tags: ['analytics'], summary: 'Record analytics event', body: { type: 'object', properties: { event_name: { type: 'string' }, properties: { type: 'object', additionalProperties: true } }, required: ['event_name'] }, response: { 200: { type: 'object', properties: { ok: { type: 'boolean' } } } } } }, async (req, reply) => {
    // @ts-ignore
    const user = req.user as { id: string };
    const body = (req.body || {}) as any;
    const event_name = String(body.event_name || 'custom');
    const properties = body.properties || {};
    db.analytics.push({ user_id: user.id, event_name, properties, ts: Date.now() });
    return { ok: true };
  });

  app.get('/analytics', { preHandler: requireAuth, schema: { tags: ['analytics'], summary: 'List recent analytics events', querystring: { type: 'object', properties: { limit: { type: 'integer', minimum: 1, maximum: 1000 } } }, response: { 200: { type: 'array', items: { type: 'object', properties: { user_id: { type: 'string' }, event_name: { type: 'string' }, properties: { type: 'object', additionalProperties: true }, ts: { type: 'number' } } } } } } }, async (req, reply) => {
    // @ts-ignore
    const user = req.user as { id: string };
    const q = (req.query || {}) as any;
    const limit = Math.min(Math.max(Number(q.limit || 100), 1), 1000);
    const events = db.analytics
      .filter(e => e.user_id === user.id)
      .sort((a, b) => b.ts - a.ts)
      .slice(0, limit);
    return events;
  });

  app.get('/analytics/summary', { preHandler: requireAuth, schema: { tags: ['analytics'], summary: 'Analytics summary (counts and last timestamps)', response: { 200: { type: 'object', properties: { total_events: { type: 'integer' }, by_event: { type: 'object', additionalProperties: { type: 'object', properties: { count: { type: 'integer' }, last_ts: { type: 'number' } } } } } } } } }, async (req, reply) => {
    // @ts-ignore
    const user = req.user as { id: string };
    const events = db.analytics.filter(e => e.user_id === user.id);
    const by_event: Record<string, { count: number; last_ts: number }> = {};
    for (const e of events) {
      if (!by_event[e.event_name]) by_event[e.event_name] = { count: 0, last_ts: 0 };
      by_event[e.event_name].count += 1;
      if (e.ts > by_event[e.event_name].last_ts) by_event[e.event_name].last_ts = e.ts;
    }
    return { total_events: events.length, by_event };
  });
}
