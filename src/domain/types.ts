export type CategoryColorId = 'coral' | 'mint' | 'blue' | 'marigold' | 'purple' | 'rose';
export type HabitIconId =
  | 'droplet'
  | 'book'
  | 'footprints'
  | 'sun'
  | 'moon'
  | 'pencil'
  | 'heart'
  | 'sprout'
  | 'flame'
  | 'clock'
  | 'utensils'
  | 'sparkles';
export type FrequencyType = 'daily' | '3x_week' | 'custom';
export type TimeOfDay = 'pagi' | 'siang' | 'malam';
export type LogStatus = 'completed' | 'rested';
export type RestReason = 'Sibuk' | 'Lelah' | 'Sakit' | 'Lupa';
export type AmbientSoundId = 'rain' | 'cafe' | 'whitenoise' | 'silent';
export type TabId = 'today' | 'timeline' | 'stats' | 'profile';

export interface Habit {
  id: string;
  name: string;
  icon: HabitIconId;
  color: CategoryColorId;
  frequency: FrequencyType;
  customDays?: number[]; // 0=Min..6=Sab
  timeOfDay: TimeOfDay;
  scheduledTime: string; // "HH:mm"
  durationMinutes?: number;
  targetLabel?: string;
  habitStackAfter?: string;
  reminderEnabled: boolean;
  archived: boolean;
  createdAt: string; // YYYY-MM-DD local
}

export interface HabitLog {
  id: string; // `${habitId}_${date}`
  habitId: string;
  date: string; // YYYY-MM-DD local
  status: LogStatus;
  restReason?: RestReason;
  restNote?: string;
  focusSeconds?: number;
  updatedAt: number;
}

export interface UserSettings {
  id: 'default';
  userName: string;
  onboardingCompleted: boolean;
  pauseModeActive: boolean;
  pausedDates: string[];
  dailyReminderTime: string;
  preferredIconVariant: 'coral' | 'light' | 'dark';
}

export interface CategoryColorToken {
  id: CategoryColorId;
  label: string;
  hex: string;
  soft: string;
}

export const CATEGORY_COLORS: Readonly<Record<CategoryColorId, CategoryColorToken>> = {
  coral: { id: 'coral', label: 'Fokus', hex: '#FF5A36', soft: '#FFF0EC' },
  mint: { id: 'mint', label: 'Gerak', hex: '#2EC4B6', soft: '#EAF9F7' },
  blue: { id: 'blue', label: 'Kesehatan', hex: '#3B82F6', soft: '#EFF6FF' },
  marigold: { id: 'marigold', label: 'Energi', hex: '#FFB703', soft: '#FFF8E6' },
  purple: { id: 'purple', label: 'Malam', hex: '#8B5CF6', soft: '#F3EFFE' },
  rose: { id: 'rose', label: 'Self-Care', hex: '#EC4899', soft: '#FDF2F8' },
} as const;

export type HabitTemplate = Omit<Habit, 'id' | 'archived' | 'createdAt'>;

export interface RoutinePack {
  id: string;
  title: string;
  subtitle: string;
  color: CategoryColorId;
  timeOfDay: TimeOfDay;
  habits: HabitTemplate[];
}
