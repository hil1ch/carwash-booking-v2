import { create } from "zustand";
import { persist } from "zustand/middleware";

type SelectedCityState = {
  cityId: number | null;
  setCityId: (cityId: number) => void;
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
