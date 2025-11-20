import { requireAuth } from '../middleware/auth';
import { PreferencesUpsertSchema } from '../schemas';
import { getOrCreatePreferences, upsertPreferences } from '../persistence';
export default async function preferencesRoutes(app) {
    app.get('/preferences', { preHandler: requireAuth, schema: { tags: ['preferences'], summary: 'Get preferences' } }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        const prefs = await getOrCreatePreferences(user.id);
        return prefs;
    });
    app.post('/preferences', {
        preHandler: requireAuth,
        schema: { tags: ['preferences'], summary: 'Upsert preferences', body: { type: 'object', additionalProperties: true } },
    }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        const body = PreferencesUpsertSchema.parse(req.body);
        const prefs = await upsertPreferences(user.id, body);
        return prefs;
    });
}
