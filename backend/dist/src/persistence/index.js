import { supabaseService } from '../lib/supabase';
import { upsertProfile as memUpsertProfile, listDevices as memListDevices, createDevice as memCreateDevice, updateDevice as memUpdateDevice, deleteDevice as memDeleteDevice, upsertPreferences as memUpsertPreferences, } from '../store/memory';
function useDB() {
    return Boolean(supabaseService);
}
// Profiles
export async function getOrCreateProfile(userId) {
    if (!useDB())
        return memUpsertProfile(userId, {});
    try {
        const { data, error } = await supabaseService
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .maybeSingle();
        if (error)
            throw error;
        if (!data) {
            const now = new Date().toISOString();
            const empty = { id: userId, created_at: now, updated_at: now };
            const { data: ins, error: insErr } = await supabaseService.from('profiles').insert(empty).select('*').single();
            if (insErr)
                throw insErr;
            return ins;
        }
        return data;
    }
    catch (e) {
        return memUpsertProfile(userId, {});
    }
}
export async function upsertProfile(userId, patch) {
    if (!useDB())
        return memUpsertProfile(userId, patch);
    try {
        const payload = { id: userId, ...patch };
        const { data, error } = await supabaseService
            .from('profiles')
            .upsert(payload, { onConflict: 'id' })
            .select('*')
            .single();
        if (error)
            throw error;
        return data;
    }
    catch (e) {
        return memUpsertProfile(userId, patch);
    }
}
// Devices
export async function listDevices(userId) {
    if (!useDB())
        return memListDevices(userId);
    try {
        const { data, error } = await supabaseService.from('devices').select('*').eq('user_id', userId).order('created_at');
        if (error)
            throw error;
        return data || [];
    }
    catch (e) {
        return memListDevices(userId);
    }
}
export async function createDevice(userId, data) {
    if (!useDB())
        return memCreateDevice(userId, data);
    try {
        const payload = { ...data, user_id: userId };
        const { data: ins, error } = await supabaseService.from('devices').insert(payload).select('*').single();
        if (error)
            throw error;
        return ins;
    }
    catch (e) {
        return memCreateDevice(userId, data);
    }
}
export async function updateDevice(userId, id, patch) {
    if (!useDB())
        return memUpdateDevice(userId, id, patch);
    try {
        const { data, error } = await supabaseService
            .from('devices')
            .update({ ...patch, updated_at: new Date().toISOString() })
            .eq('id', id)
            .eq('user_id', userId)
            .select('*')
            .maybeSingle();
        if (error)
            throw error;
        return data || null;
    }
    catch (e) {
        return memUpdateDevice(userId, id, patch);
    }
}
export async function deleteDevice(userId, id) {
    if (!useDB())
        return memDeleteDevice(userId, id);
    try {
        const { error } = await supabaseService.from('devices').delete().eq('id', id).eq('user_id', userId);
        if (error)
            throw error;
        return true;
    }
    catch (e) {
        return memDeleteDevice(userId, id);
    }
}
// Preferences
export async function getOrCreatePreferences(userId) {
    if (!useDB())
        return memUpsertPreferences(userId, {});
    try {
        const { data, error } = await supabaseService
            .from('preferences')
            .select('*')
            .eq('user_id', userId)
            .maybeSingle();
        if (error)
            throw error;
        if (!data) {
            const created = await upsertPreferences(userId, {});
            return created;
        }
        return data;
    }
    catch (e) {
        return memUpsertPreferences(userId, {});
    }
}
export async function upsertPreferences(userId, patch) {
    if (!useDB())
        return memUpsertPreferences(userId, patch);
    try {
        const payload = { ...patch, user_id: userId };
        const { data, error } = await supabaseService
            .from('preferences')
            .upsert(payload, { onConflict: 'user_id' })
            .select('*')
            .single();
        if (error)
            throw error;
        return data;
    }
    catch (e) {
        return memUpsertPreferences(userId, patch);
    }
}
// Analytics (fire-and-forget)
export async function recordAnalytics(userId, event, properties) {
    if (!useDB())
        return; // keep in-memory route handling as is
    try {
        await supabaseService.from('events_analytics').insert({ user_id: userId, event_name: event, properties_json: properties || {}, ts: new Date().toISOString() });
    }
    catch (e) {
        // ignore
    }
}
// Ingestions & Recommendations persistence
export async function saveWeatherIngestion(userId, payload) {
    if (!useDB())
        return;
    try {
        await supabaseService.from('ingestions_weather').insert({ user_id: userId, payload_json: payload, ts: new Date().toISOString() });
    }
    catch { }
}
export async function savePriceIngestion(region, payload) {
    if (!useDB())
        return;
    try {
        await supabaseService.from('ingestions_prices').insert({ region_code: region, payload_json: payload, ts: new Date().toISOString() });
    }
    catch { }
}
export async function saveRecommendation(userId, rec) {
    if (!useDB())
        return;
    try {
        await supabaseService.from('recommendations').insert({ user_id: userId, computed_at: new Date(rec.computed_at || Date.now()).toISOString(), items_json: rec.items, score: rec.score });
    }
    catch { }
}
export async function getLatestRecommendation(userId) {
    if (!useDB())
        return null;
    try {
        const { data, error } = await supabaseService
            .from('recommendations')
            .select('*')
            .eq('user_id', userId)
            .order('computed_at', { ascending: false })
            .limit(1)
            .maybeSingle();
        if (error)
            throw error;
        if (!data)
            return null;
        return {
            user_id: userId,
            computed_at: new Date(data.computed_at).getTime(),
            horizon_hours: 24,
            items: data.items_json,
            top_hours: [],
            score: data.score ?? 0,
        };
    }
    catch {
        return null;
    }
}
