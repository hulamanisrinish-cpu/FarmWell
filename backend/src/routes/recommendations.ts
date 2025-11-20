import { FastifyInstance } from 'fastify';
import { requireAuth } from '../middleware/auth';
import { db } from '../store/memory';
import { computeRecommendation } from '../lib/recommend';

export default async function recommendationRoutes(app: FastifyInstance) {
  app.get('/recommendations/latest', { preHandler: requireAuth, schema: { tags: ['recommendations'], summary: 'Get latest recommendation' } }, async (req, reply) => {
    // @ts-ignore
    const user = req.user as { id: string };
    const region = 'default-region';

    let rec = db.recommendations.get(user.id);
    if (!rec) {
      rec = computeRecommendation(user.id, region);
    }
    return rec;
  });
}
