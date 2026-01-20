import { ToneType, ToneOption } from '@/types/instagen';

export const TONE_OPTIONS: ToneOption[] = [
  {
    id: ToneType.CASUAL,
    label: 'Casual',
    emoji: '☕',
    description: 'Friendly and relatable, like talking to a friend.',
  },
  {
    id: ToneType.PROFESSIONAL,
    label: 'Professional',
    emoji: '💼',
    description: 'Clean, polished, and business-ready.',
  },
  {
    id: ToneType.FUNNY,
    label: 'Witty',
    emoji: '😜',
    description: 'Humorous, punny, and lighthearted.',
  },
  {
    id: ToneType.INSPIRATIONAL,
    label: 'Inspiring',
    emoji: '✨',
    description: 'Motivating and uplifting vibes.',
  },
  {
    id: ToneType.SARCASTIC,
    label: 'Sarcastic',
    emoji: '🙄',
    description: 'Dry humor and edgy commentary.',
  },
];

export const MAX_FILE_SIZE_MB = 10;
export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/heic'];
