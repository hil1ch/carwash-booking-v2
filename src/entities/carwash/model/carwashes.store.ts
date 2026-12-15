import { createJSONStorage, persist } from "zustand/middleware";
import { create } from "zustand";
import type { CarwashId } from "./types";

export interface ICarwashStore {
  favoriteIds: CarwashId[];
  toggleFavorite: (id: CarwashId) => void;
}

export const useCarwashes = create<ICarwashStore>()(
  persist(
    (set) => ({
      favoriteIds: [],

      toggleFavorite: (id) => {
        set((state) => {
          const isFavorite = state.favoriteIds.includes(id);

          return {
            favoriteIds: isFavorite
              ? state.favoriteIds.filter((favoriteId) => favoriteId !== id)
              : [...state.favoriteIds, id],
          };
        });
      },
    }),
    {
      name: "carwash-favorites",
      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        favoriteIds: state.favoriteIds,
      }),
    },
  ),
);
