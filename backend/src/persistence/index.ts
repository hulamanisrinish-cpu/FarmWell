import { supabaseService } from '../lib/supabase';
import type { Device, Preferences, Profile, UUID } from '../types';
import {
  upsertProfile as memUpsertProfile,
  listDevices as memListDevices,
  createDevice as memCreateDevice,
  updateDevice as memUpdateDevice,
  deleteDevice as memDeleteDevice,
  upsertPreferences as memUpsertPreferences,
} from '../store/memory';

function useDB() {
  return Boolean(supabaseService);
}

// Profiles
export async function getOrCreateProfile(userId: UUID): Promise<Profile> {
  if (!useDB()) return memUpsertProfile(userId, {});
  try {
    const { data, error } = await supabaseService!
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      const now = new Date().toISOString();
      const empty: Profile = { id: userId, created_at: now, updated_at: now } as Profile;
      const { data: ins, error: insErr } = await supabaseService!.from('profiles').insert(empty).select('*').single();
      if (insErr) throw insErr;
      return ins as unknown as Profile;
    }
    return data as unknown as Profile;
  } catch (e) {
    return memUpsertProfile(userId, {});
  }
}

export async function upsertProfile(userId: UUID, patch: Partial<Profile>): Promise<Profile> {
  if (!useDB()) return memUpsertProfile(userId, patch);
  try {
    const payload = { id: userId, ...patch } as any;
    const { data, error } = await supabaseService!
      .from('profiles')
      .upsert(payload, { onConflict: 'id' })
      .select('*')
      .single();
    if (error) throw error;
    return data as unknown as Profile;
  } catch (e) {
    return memUpsertProfile(userId, patch);
  }
}

// Devices
export async function listDevices(userId: UUID): Promise<Device[]> {
  if (!useDB()) return memListDevices(userId);
  try {
    const { data, error } = await supabaseService!.from('devices').select('*').eq('user_id', userId).order('created_at');
    if (error) throw error;
    return (data as unknown as Device[]) || [];
  } catch (e) {
    return memListDevices(userId);
  }
}

export async function createDevice(userId: UUID, data: Omit<Device, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<Device> {
  if (!useDB()) return memCreateDevice(userId, data);
  try {
    const payload = { ...data, user_id: userId } as any;
    const { data: ins, error } = await supabaseService!.from('devices').insert(payload).select('*').single();
    if (error) throw error;
    return ins as unknown as Device;
  } catch (e) {
    return memCreateDevice(userId, data);
  }
}

export async function updateDevice(userId: UUID, id: UUID, patch: Partial<Device>): Promise<Device | null> {
  if (!useDB()) return memUpdateDevice(userId, id, patch);
  try {
    const { data, error } = await supabaseService!
      .from('devices')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', id)
      .eq('user_id', userId)
      .select('*')
      .maybeSingle();
    if (error) throw error;
    return (data as unknown as Device) || null;
  } catch (e) {
    return memUpdateDevice(userId, id, patch);
  }
}

export async function deleteDevice(userId: UUID, id: UUID): Promise<boolean> {
  if (!useDB()) return memDeleteDevice(userId, id);
  try {
    const { error } = await supabaseService!.from('devices').delete().eq('id', id).eq('user_id', userId);
    if (error) throw error;
    return true;
  } catch (e) {
    return memDeleteDevice(userId, id);
  }
}

// Preferences
export async function getOrCreatePreferences(userId: UUID): Promise<Preferences> {
  if (!useDB()) return memUpsertPreferences(userId, {});
  try {
    const { data, error } = await supabaseService!
      .from('preferences')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      const created = await upsertPreferences(userId, {});
      return created;
    }
    return data as unknown as Preferences;
  } catch (e) {
    return memUpsertPreferences(userId, {});
  }
}

export async function upsertPreferences(userId: UUID, patch: Partial<Preferences>): Promise<Preferences> {
  if (!useDB()) return memUpsertPreferences(userId, patch);
  try {
    const payload = { ...patch, user_id: userId } as any;
    const { data, error } = await supabaseService!
      .from('preferences')
      .upsert(payload, { onConflict: 'user_id' })
      .select('*')
      .single();
    if (error) throw error;
    return data as unknown as Preferences;
  } catch (e) {
    return memUpsertPreferences(userId, patch);
  }
}

// Analytics (fire-and-forget)
export async function recordAnalytics(userId: UUID | null, event: string, properties?: any) {
  if (!useDB()) return; // keep in-memory route handling as is
  try {
    await supabaseService!.from('events_analytics').insert({ user_id: userId, event_name: event, properties_json: properties || {}, ts: new Date().toISOString() });
  } catch (e) {
    // ignore
  }
}

// Ingestions & Recommendations persistence
export async function saveWeatherIngestion(userId: UUID, payload: any) {
  if (!useDB()) return;
  try {
    await supabaseService!.from('ingestions_weather').insert({ user_id: userId, payload_json: payload, ts: new Date().toISOString() });
  } catch {}
}

export async function savePriceIngestion(region: string, payload: any) {
  if (!useDB()) return;
  try {
    await supabaseService!.from('ingestions_prices').insert({ region_code: region, payload_json: payload, ts: new Date().toISOString() });
  } catch {}
}

export async function saveRecommendation(userId: UUID, rec: { items: any[]; score: number; computed_at?: number }) {
  if (!useDB()) return;
  try {
    await supabaseService!.from('recommendations').insert({ user_id: userId, computed_at: new Date(rec.computed_at || Date.now()).toISOString(), items_json: rec.items, score: rec.score });
  } catch {}
}

export async function getLatestRecommendation(userId: UUID): Promise<any | null> {
  if (!useDB()) return null;
  try {
    const { data, error } = await supabaseService!
      .from('recommendations')
      .select('*')
      .eq('user_id', userId)
      .order('computed_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      user_id: userId,
      computed_at: new Date(data.computed_at as any).getTime(),
      horizon_hours: 24,
      items: data.items_json,
      top_hours: [],
      score: data.score ?? 0,
    };
  } catch {
    return null;
  }
}
