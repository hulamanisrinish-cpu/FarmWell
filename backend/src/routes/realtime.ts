import { FastifyInstance } from 'fastify';
import { requireAuth } from '../middleware/auth';
import { sseHub } from '../lib/sse';

export default async function realtimeRoutes(app: FastifyInstance) {
  app.get('/realtime/stream', { preHandler: requireAuth, schema: { tags: ['realtime'], summary: 'SSE stream of realtime updates' } }, async (req, reply) => {
    // @ts-ignore
    const user = req.user as { id: string };
    const client = sseHub.add(user.id, reply);
    client.send('hello', { ok: true, ts: Date.now() });
    const interval = setInterval(() => client.send('tick', { ts: Date.now() }), 10000);
    req.raw.on('close', () => {
      clearInterval(interval);
      sseHub.remove(client);
    });
    return reply; // keep open
  });
}
