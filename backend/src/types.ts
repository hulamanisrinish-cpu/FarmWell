export type UUID = string;

export type Profile = {
  id: UUID; // user id
  display_name?: string;
  home_timezone?: string;
  location_lat?: number;
  location_lon?: number;
  created_at: string;
  updated_at: string;
};

export type Device = {
  id: UUID;
  user_id: UUID;
  name: string;
  category?: string;
  power_watts?: number;
  is_critical?: boolean;
  created_at: string;
  updated_at: string;
};

export type Preferences = {
  id: UUID;
  user_id: UUID;
  comfort_temp_min?: number;
  comfort_temp_max?: number;
  max_defer_hours?: number;
  quiet_hours_start?: string; // HH:mm
  quiet_hours_end?: string; // HH:mm
};
