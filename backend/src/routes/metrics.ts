import { FastifyInstance } from 'fastify';
import { db } from '../store/memory';

export default async function metricsRoutes(app: FastifyInstance) {
  app.get('/metrics/basic', { schema: { tags: ['metrics'], summary: 'Basic service metrics', response: { 200: { type: 'object', additionalProperties: true } } } }, async () => {
    return {
      profiles: db.profiles.size,
      users_with_devices: Array.from(db.devices.values()).filter((a) => a.length > 0).length,
      total_devices: Array.from(db.devices.values()).reduce((s, a) => s + a.length, 0),
      analytics_events: db.analytics.length,
      recommendations: db.recommendations.size,
      weather_entries: db.weather.size,
      price_regions: db.prices.size,
      ts: Date.now(),
    };
  });
}
