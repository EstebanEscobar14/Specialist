export interface Team {
  name: string;
  logo: string;
}

export interface Score {
  home: number;
  away: number;
}

export type EventStatus = 'completed' | 'upcoming' | 'suspended';

export interface SportsEvent {
  id: number;
  matchday: number;
  date: string;       // formato ISO: "2025-08-16"
  time: string;       // formato "HH:mm"
  stadium: string;
  homeTeam: Team;
  awayTeam: Team;
  score: Score;
  status: EventStatus;
}

export interface EventResponse {
  laliga: SportsEvent[];
  total: number;
  current_page: number;
  total_pages: number;
}


// core/constants/file.constants.ts
export const ALLOWED_IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'svg', 'webp'];
export const MAX_IMAGE_SIZE_MB = 5;
export const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024;
export const DEFAULT_FALLBACK_IMAGE = '/images/fallback.png';
