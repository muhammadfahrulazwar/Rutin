import React from 'react';
import {
  BookOpen,
  Clock,
  Droplets,
  Flame,
  Footprints,
  Heart,
  Moon,
  Pencil,
  Sparkles,
  Sprout,
  Sun,
  Utensils,
  type LucideIcon,
} from 'lucide-react';
import type { HabitIconId } from '../../domain/types';

export const HABIT_ICON_MAP: Record<HabitIconId, LucideIcon> = {
  droplet: Droplets,
  book: BookOpen,
  footprints: Footprints,
  sun: Sun,
  moon: Moon,
  pencil: Pencil,
  heart: Heart,
  sprout: Sprout,
  flame: Flame,
  clock: Clock,
  utensils: Utensils,
  sparkles: Sparkles,
};

export const HABIT_ICON_OPTIONS: readonly { id: HabitIconId; label: string }[] = [
  { id: 'droplet', label: 'Hidrasi' },
  { id: 'book', label: 'Baca' },
  { id: 'footprints', label: 'Gerak' },
  { id: 'sun', label: 'Pagi' },
  { id: 'moon', label: 'Tidur' },
  { id: 'pencil', label: 'Jurnal' },
  { id: 'heart', label: 'Sehat' },
  { id: 'sprout', label: 'Tumbuh' },
] as const;

export interface HabitIconProps {
  id: HabitIconId;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export const HabitIcon: React.FC<HabitIconProps> = ({
  id,
  size = 20,
  strokeWidth = 1.9,
  className = '',
}) => {
  const Icon = HABIT_ICON_MAP[id] ?? Sparkles;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" />;
};
