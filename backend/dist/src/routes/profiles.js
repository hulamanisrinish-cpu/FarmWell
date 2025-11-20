import { requireAuth } from '../middleware/auth';
import { ProfileUpsertSchema } from '../schemas';
import { getOrCreateProfile, upsertProfile as saveProfile } from '../persistence';
export default async function profileRoutes(app) {
    app.post('/profiles', {
        preHandler: requireAuth,
        schema: {
            tags: ['profiles'],
            summary: 'Create/Update profile',
            body: {
                type: 'object',
                additionalProperties: true,
            },
            response: {
                200: {
                    type: 'object',
                    properties: {
                        id: { type: 'string' },
                        display_name: { type: 'string' },
                        home_timezone: { type: 'string' },
                        location_lat: { type: 'number' },
                        location_lon: { type: 'number' },
                        created_at: { type: 'string' },
                        updated_at: { type: 'string' },
                    },
                },
            },
        },
    }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        const body = ProfileUpsertSchema.parse(req.body);
        const profile = await saveProfile(user.id, body);
        return profile;
    });
    app.get('/profiles/me', { preHandler: requireAuth, schema: { tags: ['profiles'], summary: 'Get my profile' } }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        const profile = await getOrCreateProfile(user.id);
        return profile;
    });
}
