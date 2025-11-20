import { upsertPreferences, upsertProfile, createDevice } from './store/memory';
import fs from 'node:fs';
import path from 'node:path';
export function loadSeedsIfPresent() {
    try {
        const file = path.join(process.cwd(), 'seeds', 'seeds.json');
        if (!fs.existsSync(file))
            return false;
        const raw = fs.readFileSync(file, 'utf-8');
        const seeds = JSON.parse(raw);
        const userId = seeds.user_id || '00000000-0000-4000-a000-000000000001';
        upsertProfile(userId, seeds.profile || {});
        upsertPreferences(userId, seeds.preferences || {});
        if (Array.isArray(seeds.devices)) {
            for (const d of seeds.devices) {
                createDevice(userId, {
                    name: d.name,
                    category: d.category,
                    power_watts: d.power_watts,
                    is_critical: d.is_critical,
                });
            }
        }
        return true;
    }
    catch (e) {
        // eslint-disable-next-line no-console
        console.error('Failed to load seeds:', e);
        return false;
    }
}
