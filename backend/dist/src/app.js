import Fastify from 'fastify';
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
export async function buildApp() {
    const app = Fastify({ logger: { transport: { target: 'pino-pretty' } } });
    await app.register(cors, { origin: env.corsOrigin, credentials: true });
    await app.register(swagger, {
        openapi: {
            info: { title: 'Home Energy Optimizer API', version: '0.1.0' },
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
    await app.register(swaggerUI, { routePrefix: '/docs', uiConfig: { url: '/documentation/json', docExpansion: 'list', deepLinking: true } });
    app.addHook('onRequest', async (req, reply) => {
        const rid = req.id || req.headers['x-request-id'];
        if (rid)
            reply.header('x-request-id', String(rid));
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
    app.setErrorHandler((err, req, reply) => {
        req.log.error({ err, requestId: req.id }, 'unhandled_error');
        const code = err.statusCode || 500;
        reply.code(code).send({ code: 'error', message: err.message });
    });
    if (env.demoMode) {
        const loaded = loadSeedsIfPresent();
        app.log.info({ loaded }, 'demo_seeds_loaded');
    }
    return app;
}
