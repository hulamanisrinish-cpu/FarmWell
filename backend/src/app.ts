import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import { env } from './env';
import healthRoutes from './routes/health';
import meRoutes from './routes/me';
import realtimeRoutes from './routes/realtime';
import profileRoutes from './routes/profiles';
import deviceRoutes from './routes/devices';
import preferencesRoutes from './routes/preferences';
import { loadSeedsIfPresent } from './demo';
import ingestRoutes from './routes/ingest';
import recommendationRoutes from './routes/recommendations';
import analyticsRoutes from './routes/analytics';
import metricsRoutes from './routes/metrics';
import webRoutes from './routes/web';

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({ logger: { transport: { target: 'pino-pretty' } } });

  await app.register(cors, { origin: env.corsOrigin, credentials: true });
  await app.register(swagger, {
    openapi: {
      info: { title: 'FarmWell API', version: '0.1.0' },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
      security: [{ bearerAuth: [] }],
    },
  });
  await app.register(swaggerUI);
  // Redirect helpers for legacy /docs paths
  app.get('/docs', async (req, reply) => reply.redirect(302, '/documentation'));
  app.get('/docs/*', async (req, reply) => reply.redirect(302, '/documentation'));

  app.addHook('onRequest', async (req, reply) => {
    const rid = (req as any).id || req.headers['x-request-id'];
    if (rid) reply.header('x-request-id', String(rid));
  });

  await app.register(healthRoutes);
  await app.register(meRoutes);
  await app.register(realtimeRoutes);
  await app.register(profileRoutes);
  await app.register(deviceRoutes);
  await app.register(preferencesRoutes);
  await app.register(ingestRoutes);
  await app.register(recommendationRoutes);
  await app.register(analyticsRoutes);
  await app.register(metricsRoutes);
  await app.register(webRoutes);

  app.setErrorHandler((err, req, reply) => {
    req.log.error({ err, requestId: (req as any).id }, 'unhandled_error');
    const code = (err as any).statusCode || 500;
    reply.code(code).send({ code: 'error', message: err.message });
  });

  if (env.demoMode) {
    const loaded = loadSeedsIfPresent();
    app.log.info({ loaded }, 'demo_seeds_loaded');
  }

  return app;
}
