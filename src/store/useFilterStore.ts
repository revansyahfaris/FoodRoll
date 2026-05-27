import { create } from 'zustand';

interface FilterState {
  lat: number | null;
  lng: number | null;
  radius: number;
  minRating: number;
  maxBudget: number | null;
  openNow: boolean;
  category: string;
  skipIds: string[];
  setLocation: (lat: number, lng: number) => void;
  setRadius: (radius: number) => void;
  setMinRating: (rating: number) => void;
  setMaxBudget: (budget: number | null) => void;
  setOpenNow: (openNow: boolean) => void;
  setCategory: (category: string) => void;
  addSkipId: (id: string) => void;
  resetSkips: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  lat: null,
  lng: null,
  radius: 1000,
  minRating: 3.5,
  maxBudget: 50000,
  openNow: true,
  category: 'all',
  skipIds: [],
  setLocation: (lat, lng) => set({ lat, lng }),
  setRadius: (radius) => set({ radius }),
  setMinRating: (minRating) => set({ minRating }),
  setMaxBudget: (maxBudget) => set({ maxBudget }),
  setOpenNow: (openNow) => set({ openNow }),
  setCategory: (category) => set({ category }),
  addSkipId: (id) => set((state) => ({ 
    skipIds: state.skipIds.length < 10 ? [...state.skipIds, id] : state.skipIds 
  })),
  resetSkips: () => set({ skipIds: [] }),
}));
