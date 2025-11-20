import { requireAuth } from '../middleware/auth';
import { db } from '../store/memory';
export default async function analyticsRoutes(app) {
    app.post('/analytics', { preHandler: requireAuth, schema: { tags: ['analytics'], summary: 'Record analytics event', body: { type: 'object', properties: { event_name: { type: 'string' }, properties: { type: 'object', additionalProperties: true } }, required: ['event_name'] }, response: { 200: { type: 'object', properties: { ok: { type: 'boolean' } } } } } }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        const body = (req.body || {});
        const event_name = String(body.event_name || 'custom');
        const properties = body.properties || {};
        db.analytics.push({ user_id: user.id, event_name, properties, ts: Date.now() });
        return { ok: true };
    });
}
