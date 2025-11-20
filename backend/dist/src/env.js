import 'dotenv/config';
const required = (key, optional = false) => {
    const v = process.env[key];
    if (!v && !optional)
        throw new Error(`Missing env ${key}`);
    return v || '';
};
export const env = {
    port: Number(process.env.PORT || 4000),
    nodeEnv: process.env.NODE_ENV || 'development',
    corsOrigin: process.env.CORS_ORIGIN || '*',
    supabaseUrl: required('SUPABASE_URL', true),
    supabaseAnonKey: required('SUPABASE_ANON_KEY', true),
    supabaseServiceRoleKey: required('SUPABASE_SERVICE_ROLE_KEY', true),
    openWeatherApiKey: process.env.OPENWEATHER_API_KEY || '',
    priceApiProvider: (process.env.PRICE_API_PROVIDER || 'octopus'),
    octopusApiKey: process.env.OCTOPUS_API_KEY || '',
    eiaApiKey: process.env.EIA_API_KEY || '',
    demoMode: (process.env.DEMO_MODE || 'true').toLowerCase() === 'true',
};
