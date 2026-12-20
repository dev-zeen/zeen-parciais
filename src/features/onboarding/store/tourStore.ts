import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type TourState = {
  hydrated: boolean;
  seenBy: string[];
  running: boolean;
  step: number;
  start: () => void;
  goTo: (step: number) => void;
  finish: (userId: string) => void;
};

export const useTourStore = create<TourState>()(
  persist(
    (set) => ({
      hydrated: false,
      seenBy: [],
      running: false,
      step: 0,
      start: () => set({ running: true, step: 0 }),
      goTo: (step) => set({ step }),
      finish: (userId) =>
        set((state) => ({
          running: false,
          step: 0,
          seenBy: state.seenBy.includes(userId) ? state.seenBy : [...state.seenBy, userId],
        })),
    }),
    {
      name: '@onboarding-tour',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: ({ seenBy }) => ({ seenBy }),
      onRehydrateStorage: () => () => useTourStore.setState({ hydrated: true }),
    }
  )
);
