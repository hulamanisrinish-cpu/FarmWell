import { FastifyInstance } from 'fastify';
import { readFile } from 'fs/promises';
import { resolve } from 'path';

export default async function webRoutes(app: FastifyInstance) {
  app.get('/app', { schema: { tags: ['web'], summary: 'FarmWell Web UI' } }, async (req, reply) => {
    try {
      const p = resolve('d:/farmer/frontend-static/index.html');
      const html = await readFile(p, 'utf8');
      reply.header('content-type', 'text/html; charset=utf-8').send(html);
    } catch {
      const fallback = '<!doctype html><html><head><meta charset="utf-8"><title>FarmWell</title></head><body><p>FarmWell UI not found at d:/farmer/frontend-static/index.html</p></body></html>';
      reply.header('content-type', 'text/html; charset=utf-8').send(fallback);
    }
  });
}
