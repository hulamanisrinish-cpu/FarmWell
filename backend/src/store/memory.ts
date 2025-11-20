import { randomUUID } from 'node:crypto';
import type { Device, Preferences, Profile, UUID } from '../types';

export type MemoryDB = {
  profiles: Map<UUID, Profile>;
  devices: Map<UUID, Device[]>;
  preferences: Map<UUID, Preferences>;
  weather: Map<UUID, { hourly: { ts: number; value: number }[]; at: number; fallback: boolean }>;
  prices: Map<string, { hourly: { ts: number; value: number }[]; at: number; fallback: boolean }>;
  recommendations: Map<UUID, any>;
  analytics: Array<{ user_id: UUID; event_name: string; properties?: any; ts: number }>;
};

export const db: MemoryDB = {
  profiles: new Map(),
  devices: new Map(),
  preferences: new Map(),
  weather: new Map(),
  prices: new Map(),
  recommendations: new Map(),
  analytics: [],
};

export function upsertProfile(userId: UUID, patch: Partial<Profile>): Profile {
  const now = new Date().toISOString();
  const current = db.profiles.get(userId) || ({ id: userId, created_at: now, updated_at: now } as Profile);
  const next: Profile = { ...current, ...patch, id: userId, updated_at: now };
  db.profiles.set(userId, next);
  return next;
}

export function listDevices(userId: UUID): Device[] {
  return db.devices.get(userId) || [];
}

export function createDevice(userId: UUID, data: Omit<Device, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Device {
  const now = new Date().toISOString();
  const d: Device = { id: randomUUID(), user_id: userId, created_at: now, updated_at: now, ...data } as Device;
  const arr = db.devices.get(userId) || [];
  arr.push(d);
  db.devices.set(userId, arr);
  return d;
}

export function updateDevice(userId: UUID, id: UUID, patch: Partial<Device>): Device | null {
  const arr = db.devices.get(userId) || [];
  const idx = arr.findIndex((d) => d.id === id);
  if (idx === -1) return null;
  const next = { ...arr[idx], ...patch, updated_at: new Date().toISOString() } as Device;
  arr[idx] = next;
  db.devices.set(userId, arr);
  return next;
}

export function deleteDevice(userId: UUID, id: UUID): boolean {
  const arr = db.devices.get(userId) || [];
  const next = arr.filter((d) => d.id !== id);
  const changed = next.length !== arr.length;
  db.devices.set(userId, next);
  return changed;
}

export function upsertPreferences(userId: UUID, patch: Partial<Preferences>): Preferences {
  const current = db.preferences.get(userId) || ({ id: userId, user_id: userId } as Preferences);
  const next: Preferences = { ...current, ...patch, id: userId, user_id: userId } as Preferences;
  db.preferences.set(userId, next);
  return next;
}
