// ============================================
// RizzAI - Type Definitions
// ============================================

export type ToneType =
  | 'romantic'
  | 'funny'
  | 'flirty'
  | 'bold'
  | 'cheesy'
  | 'intellectual'
  | 'sarcastic';

export interface ToneOption {
  id: ToneType;
  label: string;
  emoji: string;
  isPremium: boolean;
  description: string;
}

export interface Generation {
  id: string;
  imageUri: string;
  tone: ToneType;
  suggestions: string[];
  isFavorite: boolean;
  createdAt: number;
  context?: string; // AI-extracted context from screenshot
  isFollowUp?: boolean;
  parentGenerationId?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  isPro: boolean;
  dailyUsageCount: number;
  lastUsageDate: string; // YYYY-MM-DD
  createdAt: number;
}

export interface AppState {
  // Auth
  user: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  // Current flow
  currentImageUri: string | null;
  currentTone: ToneType | null;
  currentSuggestions: string[];
  currentContext: string | null;
  isGenerating: boolean;

  // History
  generations: Generation[];

  // Usage
  dailyUsageCount: number;
  lastUsageDate: string;

  // Actions
  setUser: (user: UserProfile | null) => void;
  setLoading: (loading: boolean) => void;
  setCurrentImage: (uri: string | null) => void;
  setCurrentTone: (tone: ToneType | null) => void;
  setSuggestions: (suggestions: string[], context: string | null) => void;
  setGenerating: (generating: boolean) => void;
  addGeneration: (generation: Generation) => void;
  toggleFavorite: (generationId: string) => void;
  incrementUsage: () => void;
  resetFlow: () => void;
  setGenerations: (generations: Generation[]) => void;
}

// Navigation types
export type RootStackParamList = {
  Auth: undefined;
  MainTabs: undefined;
  ToneSelect: undefined;
  Results: undefined;
  ContinueChat: { generationId: string };
  Paywall: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  Settings: undefined;
};
