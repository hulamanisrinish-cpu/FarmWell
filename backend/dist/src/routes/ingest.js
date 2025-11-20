import { requireAuth } from '../middleware/auth';
import { db } from '../store/memory';
import { fetchPrices, fetchWeather } from '../lib/external';
import { computeRecommendation } from '../lib/recommend';
import { sseHub } from '../lib/sse';
import { savePriceIngestion, saveRecommendation, saveWeatherIngestion } from '../persistence';
export default async function ingestRoutes(app) {
    app.post('/ingest/now', { preHandler: requireAuth, schema: { tags: ['ingestion'], summary: 'Fetch weather and prices and compute recommendation', response: { 200: { type: 'object', properties: { ok: { type: 'boolean' }, weather_points: { type: 'number' }, price_points: { type: 'number' }, weather_fallback: { type: 'boolean' }, price_fallback: { type: 'boolean' }, recommendation_score: { type: 'number' } }, example: { ok: true, weather_points: 24, price_points: 24, weather_fallback: true, price_fallback: true, recommendation_score: 78 } } } } }, async (req, reply) => {
        // @ts-ignore
        const user = req.user;
        const profile = db.profiles.get(user.id);
        const region = 'default-region'; // MVP placeholder; derive from TZ/latlon later
        if (!profile?.location_lat || !profile?.location_lon) {
            return reply.code(400).send({ code: 'bad_request', message: 'Missing profile location' });
        }
        const [weather, prices] = await Promise.all([
            fetchWeather(profile.location_lat, profile.location_lon),
            fetchPrices(region),
        ]);
        db.weather.set(user.id, { hourly: weather.hourly, at: Date.now(), fallback: weather.fallback });
        db.prices.set(region, { hourly: prices.hourly, at: Date.now(), fallback: prices.fallback });
        // persist when DB available
        await Promise.all([
            saveWeatherIngestion(user.id, weather),
            savePriceIngestion(region, prices),
        ]);
        const rec = computeRecommendation(user.id, region);
        sseHub.broadcast(user.id, 'recommendation', rec);
        db.analytics.push({ user_id: user.id, event_name: 'recommendation_computed', properties: { fallback: weather.fallback || prices.fallback }, ts: Date.now() });
        await saveRecommendation(user.id, rec);
        return {
            ok: true,
            weather_points: weather.hourly.length,
            price_points: prices.hourly.length,
            weather_fallback: weather.fallback,
            price_fallback: prices.fallback,
            recommendation_score: rec.score,
        };
    });
}
