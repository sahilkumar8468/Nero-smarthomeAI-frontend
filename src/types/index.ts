export type NeroState = 'idle' | 'thinking' | 'speaking' | 'success' | 'warning';

export interface Device {
  id: number;
  name: string;
  device_type: 'ac' | 'fan' | 'light' | 'tv' | 'refrigerator';
  room_id: number;
  room_name?: string;
  is_on: boolean;
  is_simulated: boolean;
  power_watts: number;
  current_setting: string;
  ac_temperature?: number | null;
  fan_speed?: number | null;
  brightness?: number | null;
  schedule?: string | null;
  daily_kwh: number;
  updated_at?: string | null;
}

export interface Room {
  id: number;
  name: string;
  room_type: string;
  area_sqm: number;
  temperature: number;
  humidity: number;
  target_temperature: number;
  lighting_status: string;
  occupancy: boolean;
  active_devices_count: number;
  total_devices_count: number;
  current_power_watts: number;
  devices: Device[];
}

export interface EnergyPoint {
  label: string;
  consumption_kwh: number;
  cost_usd: number;
  avg_temperature: number;
  active_appliances: number;
}

export interface DashboardSummary {
  timestamp: string;
  home_status: string;
  weather: {
    outdoor_temperature: number;
    outdoor_humidity: number;
    condition: string;
  };
  stats: {
    total_consumption_kwh: number;
    current_power_kw: number;
    estimated_daily_cost_usd: number;
    estimated_monthly_bill_usd: number;
    active_appliances: number;
    total_appliances: number;
    avg_home_temperature: number;
    avg_home_humidity: number;
    energy_saving_percentage: number;
  };
  nero: {
    state: NeroState;
    insight: string;
    greeting: string;
  };
  controls: {
    energy_saving_mode: boolean;
    auto_temp_control: boolean;
    simulation_active: boolean;
    all_lights_on: boolean;
  };
  rooms: Room[];
  room_consumption: {
    room_id: number;
    room_name: string;
    daily_kwh: number;
    temperature: number;
  }[];
  energy_series: {
    hourly: EnergyPoint[];
    daily: EnergyPoint[];
    weekly: EnergyPoint[];
    monthly: EnergyPoint[];
  };
}

export interface AutomationRule {
  id: number;
  name: string;
  description: string;
  condition_metric: string;
  condition_operator: string;
  threshold_value: number;
  threshold_max?: number | null;
  target_room: string;
  action_type: string;
  action_message: string;
  is_enabled: boolean;
  last_triggered_at?: string | null;
  trigger_count: number;
  created_at?: string | null;
}

export interface ActivityItem {
  id: number;
  timestamp: string;
  category: string;
  severity: string;
  title: string;
  details: string;
  source: string;
}

export interface ChatMessage {
  id?: number;
  sender: 'user' | 'nero';
  message: string;
  intent?: string | null;
  nero_state?: NeroState;
  timestamp?: string | null;
}

export interface SystemSettings {
  electricity_rate_per_kwh: number;
  energy_saving_mode: boolean;
  auto_temp_control: boolean;
  simulation_active: boolean;
  consumption_alert_threshold_kwh: number;
  temp_alert_threshold_c: number;
  outdoor_temperature: number;
  outdoor_humidity: number;
  weather_condition: string;
  last_fuzzy_explanation: string;
}
