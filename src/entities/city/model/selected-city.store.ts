import { create } from "zustand";
import { persist } from "zustand/middleware";

type SelectedCityState = {
  cityId: string | null;
  setCityId: (cityId: string) => void;
};

export const useSelectedCity = create<SelectedCityState>()(
  persist(
    (set) => ({
      cityId: null,
      setCityId: (cityId) => set({ cityId }),
    }),
    {
      name: "selected-city",
      partialize: (state) => ({ cityId: state.cityId }),
    },
  ),
);
