import { randomUUID } from 'node:crypto';
export const db = {
    profiles: new Map(),
    devices: new Map(),
    preferences: new Map(),
    weather: new Map(),
    prices: new Map(),
    recommendations: new Map(),
    analytics: [],
};
export function upsertProfile(userId, patch) {
    const now = new Date().toISOString();
    const current = db.profiles.get(userId) || { id: userId, created_at: now, updated_at: now };
    const next = { ...current, ...patch, id: userId, updated_at: now };
    db.profiles.set(userId, next);
    return next;
}
export function listDevices(userId) {
    return db.devices.get(userId) || [];
}
export function createDevice(userId, data) {
    const now = new Date().toISOString();
    const d = { id: randomUUID(), user_id: userId, created_at: now, updated_at: now, ...data };
    const arr = db.devices.get(userId) || [];
    arr.push(d);
    db.devices.set(userId, arr);
    return d;
}
export function updateDevice(userId, id, patch) {
    const arr = db.devices.get(userId) || [];
    const idx = arr.findIndex((d) => d.id === id);
    if (idx === -1)
        return null;
    const next = { ...arr[idx], ...patch, updated_at: new Date().toISOString() };
    arr[idx] = next;
    db.devices.set(userId, arr);
    return next;
}
export function deleteDevice(userId, id) {
    const arr = db.devices.get(userId) || [];
    const next = arr.filter((d) => d.id !== id);
    const changed = next.length !== arr.length;
    db.devices.set(userId, next);
    return changed;
}
export function upsertPreferences(userId, patch) {
    const current = db.preferences.get(userId) || { id: userId, user_id: userId };
    const next = { ...current, ...patch, id: userId, user_id: userId };
    db.preferences.set(userId, next);
    return next;
}
