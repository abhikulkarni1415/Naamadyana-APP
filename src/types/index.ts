export type SupportedLanguage = 'mr' | 'hi' | 'en';

export interface DevoteeUser {
  user_id: string;
  mobile_number: string;
  full_name: string;
  full_address?: string;
  address_city: string;
  email?: string | null;
  date_of_birth?: string | null;
  whatsapp_number?: string;
  gender?: 'Male' | 'Female' | 'Other';
  preferred_language: SupportedLanguage;
  sankalp_target_daily: number; // e.g., 100, 1000
  sankalp_target_weekly?: number | null;
  sankalp_target_monthly?: number | null;
  device_token?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DependentMember {
  dependent_id: string;
  primary_user_id: string;
  name: string;
  phone_number?: string;
  email?: string;
  relationship: string; // e.g., Mother, Father, Child, Spouse, Grandparent
  created_at: string;
}

export interface JapEntry {
  entry_id: string;
  user_id: string;
  dependent_id?: string | null; // null if for primary user
  dependent_name?: string | null; // cached display name
  entry_date: string; // YYYY-MM-DD
  session_count: number;
  sankalp_id?: string;
  synced_from_offline: boolean;
  created_at: string;
  updated_at: string;
}

export interface SatsangGroup {
  group_id: string;
  name: string;
  is_public: boolean;
  event_type: 'Satsang' | 'Navratri' | 'Akhand Jap' | 'Special Event';
  frequency: 'Daily' | 'Weekly' | 'One-time';
  start_date: string;
  end_date: string;
  organizer_name: string;
  organizer_phone: string;
  organizer_email?: string;
  show_phone_privacy: boolean;
  total_jap_count: number;
  participant_count: number;
  whatsapp_link?: string;
  location_map_link?: string;
  created_at: string;
}

export interface SpiritualArticle {
  content_id: string;
  content_type: 'naam_aparadh' | 'spiritual_wisdom';
  number?: number;
  title_mr: string;
  title_hi: string;
  title_en: string;
  description_mr: string;
  description_hi: string;
  description_en: string;
}

export interface JapSummaryMetrics {
  thisWeekJap: number;
  thisMonthJap: number;
  totalCumulativeJap: number;
  todayJap: number;
  selectedDateJap: number;
}
