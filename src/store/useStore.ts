import { create } from 'zustand';
import { AppState, Generation, ToneType, UserProfile } from '../types';
import { FREE_DAILY_LIMIT } from '../constants/tones';

const getToday = () => new Date().toISOString().split('T')[0];

export const useStore = create<AppState>((set, get) => ({
  // Auth
  user: null,
  isAuthenticated: false,
  isLoading: true,

  // Current flow
  currentImageUri: null,
  currentTone: null,
  currentSuggestions: [],
  currentContext: null,
  isGenerating: false,

  // History
  generations: [],

  // Usage
  dailyUsageCount: 0,
  lastUsageDate: getToday(),

  // Actions
  setUser: (user: UserProfile | null) =>
    set({
      user,
      isAuthenticated: !!user,
      isLoading: false,
      dailyUsageCount: user?.dailyUsageCount || 0,
      lastUsageDate: user?.lastUsageDate || getToday(),
    }),

  setLoading: (isLoading: boolean) => set({ isLoading }),

  setCurrentImage: (uri: string | null) => set({ currentImageUri: uri }),

  setCurrentTone: (tone: ToneType | null) => set({ currentTone: tone }),

  setSuggestions: (suggestions: string[], context: string | null) =>
    set({ currentSuggestions: suggestions, currentContext: context }),

  setGenerating: (isGenerating: boolean) => set({ isGenerating }),

  addGeneration: (generation: Generation) =>
    set((state) => ({
      generations: [generation, ...state.generations],
    })),

  toggleFavorite: (generationId: string) =>
    set((state) => ({
      generations: state.generations.map((g) =>
        g.id === generationId ? { ...g, isFavorite: !g.isFavorite } : g
      ),
    })),

  incrementUsage: () => {
    const today = getToday();
    const state = get();
    if (state.lastUsageDate === today) {
      set({ dailyUsageCount: state.dailyUsageCount + 1 });
    } else {
      set({ dailyUsageCount: 1, lastUsageDate: today });
    }
  },

  resetFlow: () =>
    set({
      currentImageUri: null,
      currentTone: null,
      currentSuggestions: [],
      currentContext: null,
      isGenerating: false,
    }),

  setGenerations: (generations: Generation[]) => set({ generations }),
}));

// Selectors
export const useCanGenerate = () => {
  const { user, dailyUsageCount, lastUsageDate } = useStore();
  const today = getToday();
  if (user?.isPro) return true;
  if (lastUsageDate !== today) return true;
  return dailyUsageCount < FREE_DAILY_LIMIT;
};

export const useRemainingGenerations = () => {
  const { user, dailyUsageCount, lastUsageDate } = useStore();
  const today = getToday();
  if (user?.isPro) return Infinity;
  if (lastUsageDate !== today) return FREE_DAILY_LIMIT;
  return Math.max(0, FREE_DAILY_LIMIT - dailyUsageCount);
};
