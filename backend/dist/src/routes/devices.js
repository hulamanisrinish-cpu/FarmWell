import { requireAuth } from '../middleware/auth';
import { DeviceCreateSchema, DeviceUpdateSchema } from '../schemas';
import { createDevice, deleteDevice, listDevices, updateDevice } from '../persistence';
export default async function deviceRoutes(app) {
    app.get('/devices', { preHandler: requireAuth, schema: { tags: ['devices'], summary: 'List devices' } }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        return listDevices(user.id);
    });
    app.post('/devices', {
        preHandler: requireAuth,
        schema: {
            tags: ['devices'],
            summary: 'Create device',
            body: { type: 'object', additionalProperties: true },
            response: { 201: { type: 'object' } },
        },
    }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        const body = DeviceCreateSchema.parse(req.body);
        const device = createDevice(user.id, body);
        reply.code(201);
        return device;
    });
    app.patch('/devices/:id', {
        preHandler: requireAuth,
        schema: { tags: ['devices'], summary: 'Update device', body: { type: 'object', additionalProperties: true } },
    }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        const id = req.params.id;
        const body = DeviceUpdateSchema.parse(req.body);
        const updated = updateDevice(user.id, id, body);
        if (!updated)
            return reply.code(404).send({ code: 'not_found', message: 'Device not found' });
        return updated;
    });
    app.delete('/devices/:id', { preHandler: requireAuth, schema: { tags: ['devices'], summary: 'Delete device' } }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        const id = req.params.id;
        const ok = deleteDevice(user.id, id);
        if (!ok)
            return reply.code(404).send({ code: 'not_found', message: 'Device not found' });
        return { ok: true };
    });
}
