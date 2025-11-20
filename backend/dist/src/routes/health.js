export default async function healthRoutes(app) {
    app.get('/health', {
        schema: {
            tags: ['system'],
            summary: 'Health check',
            response: {
                200: {
                    type: 'object',
                    properties: {
                        status: { type: 'string' },
                        time: { type: 'string' },
                        version: { type: 'string' },
                    },
                },
            },
        },
    }, async () => ({ status: 'ok', time: new Date().toISOString(), version: '0.1.0' }));
}
