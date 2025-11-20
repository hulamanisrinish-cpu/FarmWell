import fetch from 'node-fetch';
import { env } from '../env';

export type HourPoint = { ts: number; value: number };

export async function fetchWeather(lat: number, lon: number): Promise<{ hourly: HourPoint[]; fallback: boolean }> {
  if (!env.openWeatherApiKey) {
    // fallback hourly temps (F) for next 24h
    const base = Date.now();
    const hourly = Array.from({ length: 24 }, (_, i) => ({ ts: base + i * 3600_000, value: 70 + Math.sin(i / 3) * 5 }));
    return { hourly, fallback: true };
  }
  const url = `https://api.openweathermap.org/data/3.0/onecall?lat=${lat}&lon=${lon}&exclude=minutely,daily,alerts&appid=${env.openWeatherApiKey}&units=imperial`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`OpenWeather error ${res.status}`);
  const data: any = await res.json();
  const hourly: HourPoint[] = (data.hourly || []).slice(0, 48).map((h: any) => ({ ts: h.dt * 1000, value: h.temp }));
  return { hourly, fallback: false };
}

export async function fetchPrices(region: string): Promise<{ hourly: HourPoint[]; fallback: boolean }> {
  // For MVP: simple Octopus-like demo or fallback
  const now = Date.now();
  if (env.priceApiProvider === 'octopus') {
    // If no key, provide a synthetic curve with a cheap valley at night
    if (!env.octopusApiKey) {
      const hourly = Array.from({ length: 24 }, (_, i) => {
        const hour = new Date(now + i * 3600_000).getHours();
        const price = hour >= 0 && hour < 6 ? 0.12 : hour >= 14 && hour <= 18 ? 0.32 : 0.22; // $/kWh
        return { ts: now + i * 3600_000, value: price };
      });
      return { hourly, fallback: true };
    }
    // Placeholder for real Octopus call; many regions require product/tariff codes
    const hourly = Array.from({ length: 24 }, (_, i) => ({ ts: now + i * 3600_000, value: 0.2 + Math.sin(i / 2) * 0.05 }));
    return { hourly, fallback: true };
  }
  // EIA fallback synthetic
  const hourly = Array.from({ length: 24 }, (_, i) => ({ ts: now + i * 3600_000, value: 0.18 + Math.cos(i / 3) * 0.06 }));
  return { hourly, fallback: true };
}
