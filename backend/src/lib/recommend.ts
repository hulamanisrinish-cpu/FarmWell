import type { Device, Preferences, UUID } from '../types';
import { db } from '../store/memory';

export type RecommendationItem = {
  device_id: UUID;
  device_name: string;
  suggested_hours: Array<{ ts: number; price: number }>;
  est_cost_kwh: number; // cost per hour if ran then (for display)
};

export type Recommendation = {
  user_id: UUID;
  computed_at: number;
  horizon_hours: number;
  items: RecommendationItem[];
  top_hours: Array<{ ts: number; price: number }>;
  score: number;
};

function inQuiet(ts: number, prefs?: Preferences): boolean {
  if (!prefs?.quiet_hours_start || !prefs?.quiet_hours_end) return false;
  const d = new Date(ts);
  const hh = d.getHours();
  const [qsH] = prefs.quiet_hours_start.split(':').map(Number);
  const [qeH] = prefs.quiet_hours_end.split(':').map(Number);
  if (qsH <= qeH) {
    return hh >= qsH && hh < qeH;
  } else {
    // overnight
    return hh >= qsH || hh < qeH;
  }
}

export function computeRecommendation(userId: UUID, region: string): Recommendation {
  const prices = db.prices.get(region)?.hourly || [];
  const devices = (db.devices.get(userId) || []) as Device[];
  const prefs = db.preferences.get(userId);

  const next24 = prices.slice(0, 24).map((p) => ({ ts: p.ts, price: p.value }));
  const filtered = next24.filter((p) => !inQuiet(p.ts, prefs));
  const sorted = [...filtered].sort((a, b) => a.price - b.price);
  const top_hours = sorted.slice(0, 3);

  const items: RecommendationItem[] = devices.map((d) => ({
    device_id: d.id,
    device_name: d.name,
    suggested_hours: top_hours,
    est_cost_kwh: top_hours[0]?.price ?? 0,
  }));

  const avgPrice = top_hours.length ? top_hours.reduce((s, h) => s + h.price, 0) / top_hours.length : 0.25;
  const baseline = 0.25; // nominal baseline
  const savings = Math.max(0, (baseline - avgPrice) / baseline);
  const comfortBonus = prefs ? 0.1 : 0; // trivial boost when prefs set
  const score = Math.round((0.6 * (savings * 100) + 0.4 * ((devices.length ? 1 : 0) * 100) + comfortBonus * 100) / 2);

  const rec: Recommendation = {
    user_id: userId,
    computed_at: Date.now(),
    horizon_hours: 24,
    items,
    top_hours,
    score,
  };
  db.recommendations.set(userId, rec);
  return rec;
}
