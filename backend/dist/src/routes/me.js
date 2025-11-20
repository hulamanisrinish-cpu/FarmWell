import { requireAuth } from '../middleware/auth';
export default async function meRoutes(app) {
    app.get('/me', { preHandler: requireAuth }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        return { id: user.id, email: user.email, aud: user.aud };
    });
}
