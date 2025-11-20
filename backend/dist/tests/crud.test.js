import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { buildApp } from '../src/app';
let app;
const auth = { authorization: 'Bearer demo', 'x-demo-user-id': '00000000-0000-4000-a000-000000000001' };
describe('profiles/devices/preferences CRUD (demo mode)', () => {
    beforeAll(async () => {
        app = await buildApp();
    });
    afterAll(async () => {
        await app.close();
    });
    it('upserts profile and fetches it', async () => {
        const res1 = await app.inject({ method: 'POST', url: '/profiles', headers: auth, payload: { display_name: 'Test User' } });
        expect(res1.statusCode).toBe(200);
        const res2 = await app.inject({ method: 'GET', url: '/profiles/me', headers: auth });
        expect(res2.statusCode).toBe(200);
        expect(res2.json().display_name).toBe('Test User');
    });
    it('creates, lists, updates and deletes a device', async () => {
        const create = await app.inject({ method: 'POST', url: '/devices', headers: auth, payload: { name: 'Washer X', power_watts: 900 } });
        expect(create.statusCode).toBe(201);
        const device = create.json();
        const list = await app.inject({ method: 'GET', url: '/devices', headers: auth });
        expect(list.statusCode).toBe(200);
        expect(Array.isArray(list.json())).toBe(true);
        const upd = await app.inject({ method: 'PATCH', url: `/devices/${device.id}`, headers: auth, payload: { power_watts: 950 } });
        expect(upd.statusCode).toBe(200);
        const del = await app.inject({ method: 'DELETE', url: `/devices/${device.id}`, headers: auth });
        expect(del.statusCode).toBe(200);
        expect(del.json().ok).toBe(true);
    });
    it('upserts preferences and gets them', async () => {
        const up = await app.inject({ method: 'POST', url: '/preferences', headers: auth, payload: { max_defer_hours: 4 } });
        expect(up.statusCode).toBe(200);
        const got = await app.inject({ method: 'GET', url: '/preferences', headers: auth });
        expect(got.statusCode).toBe(200);
        expect(got.json().max_defer_hours).toBe(4);
    });
});
