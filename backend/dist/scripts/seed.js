import fs from 'node:fs';
import path from 'node:path';
const seeds = {
    user_id: '00000000-0000-4000-a000-000000000001',
    profile: {
        display_name: 'Demo Household',
        home_timezone: 'America/Los_Angeles',
        location_lat: 37.7749,
        location_lon: -122.4194,
    },
    preferences: {
        comfort_temp_min: 68,
        comfort_temp_max: 74,
        max_defer_hours: 6,
        quiet_hours_start: '22:00',
        quiet_hours_end: '07:00',
    },
    devices: [
        { name: 'Washer', category: 'laundry', power_watts: 800, is_critical: false },
        { name: 'Dishwasher', category: 'kitchen', power_watts: 1200, is_critical: false },
        { name: 'EV Charger', category: 'garage', power_watts: 7000, is_critical: false },
    ],
};
const outDir = path.join(process.cwd(), 'seeds');
const outFile = path.join(outDir, 'seeds.json');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(seeds, null, 2));
console.log('Wrote', outFile);
