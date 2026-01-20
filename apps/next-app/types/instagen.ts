export enum ToneType {
  PROFESSIONAL = 'Professional',
  CASUAL = 'Casual',
  FUNNY = 'Funny',
  INSPIRATIONAL = 'Inspirational',
  SARCASTIC = 'Sarcastic'
}

export interface GeneratedCaption {
  text: string;
  cta: string;
  hashtags: string[];
  vibe: string;
}

export interface ToneOption {
  id: ToneType;
  label: string;
  emoji: string;
  description: string;
}

export interface GenerationState {
  isLoading: boolean;
  error: string | null;
  results: GeneratedCaption[] | null;
}