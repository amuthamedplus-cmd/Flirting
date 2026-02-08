import { ToneOption } from '../types';

export const TONES: ToneOption[] = [
  {
    id: 'romantic',
    label: 'Romantic',
    emoji: '💕',
    isPremium: false,
    description: 'Sweet & heartfelt lines',
  },
  {
    id: 'funny',
    label: 'Funny',
    emoji: '😂',
    isPremium: false,
    description: 'Humor that breaks the ice',
  },
  {
    id: 'flirty',
    label: 'Flirty',
    emoji: '😏',
    isPremium: false,
    description: 'Playful & teasing vibes',
  },
  {
    id: 'bold',
    label: 'Bold',
    emoji: '🔥',
    isPremium: true,
    description: 'Confident & daring moves',
  },
  {
    id: 'cheesy',
    label: 'Cheesy',
    emoji: '🧀',
    isPremium: true,
    description: 'So bad they\'re good',
  },
  {
    id: 'intellectual',
    label: 'Intellectual',
    emoji: '🧠',
    isPremium: true,
    description: 'Smart & witty openers',
  },
  {
    id: 'sarcastic',
    label: 'Sarcastic',
    emoji: '😈',
    isPremium: true,
    description: 'Sharp & edgy humor',
  },
];

export const FREE_DAILY_LIMIT = 5;
export const APP_NAME = 'RizzAI';
