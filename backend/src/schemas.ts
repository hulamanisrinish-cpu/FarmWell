import { z } from 'zod';

export const uuid = z.string().uuid();

export const ProfileUpsertSchema = z.object({
  display_name: z.string().min(1).max(80).optional(),
  home_timezone: z.string().min(1).max(64).optional(),
  location_lat: z.number().gte(-90).lte(90).optional(),
  location_lon: z.number().gte(-180).lte(180).optional(),
});

export const DeviceCreateSchema = z.object({
  name: z.string().min(1).max(80),
  category: z.string().min(1).max(64).optional(),
  power_watts: z.number().int().positive().max(100000).optional(),
  is_critical: z.boolean().optional(),
});
export const DeviceUpdateSchema = DeviceCreateSchema.partial();

export const PreferencesUpsertSchema = z.object({
  comfort_temp_min: z.number().optional(),
  comfort_temp_max: z.number().optional(),
  max_defer_hours: z.number().int().min(0).max(24).optional(),
  quiet_hours_start: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  quiet_hours_end: z.string().regex(/^\d{2}:\d{2}$/).optional(),
});

export type ProfileUpsert = z.infer<typeof ProfileUpsertSchema>;
export type DeviceCreate = z.infer<typeof DeviceCreateSchema>;
export type DeviceUpdate = z.infer<typeof DeviceUpdateSchema>;
export type PreferencesUpsert = z.infer<typeof PreferencesUpsertSchema>;
