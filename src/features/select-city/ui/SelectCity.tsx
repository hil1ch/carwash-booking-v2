import { useState } from "react";
import { useSelectedCity, useCitiesQuery } from "../../../entities/city";
import { useNearestCity } from "../../../shared/lib/useNearestCity";
import { CityPopover } from "./CityPopover";
import { CityPopoverContent } from "./CityPopoverContent";
import type { CityPopoverContentState } from "../model/types";

const VIEW_MODES = {
  LIST: "list",
  CONFIRM: "confirm",
} as const;

type ViewMode = (typeof VIEW_MODES)[keyof typeof VIEW_MODES];

export const SelectCity = () => {
  const citiesQuery = useCitiesQuery();
  const cityId = useSelectedCity((state) => state.cityId);
  const setCityId = useSelectedCity((state) => state.setCityId);
  const selectedCity = citiesQuery.data?.find((city) => city.id === cityId);
  const { nearestCity, status: locationStatus } = useNearestCity(
    citiesQuery.data,
    !selectedCity,
  );
  const [isManuallyOpen, setIsManuallyOpen] = useState(false);
  const [mode, setMode] = useState<ViewMode>(VIEW_MODES.CONFIRM);

  const isFirstVisit = Boolean(citiesQuery.data?.length && !selectedCity);
  const isOpen = isManuallyOpen || isFirstVisit;

  const handleSelectCity = (selectedId: number) => {
    setCityId(selectedId);
    setIsManuallyOpen(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (open) {
      if (selectedCity) {
        setMode(VIEW_MODES.LIST);
      }
      setIsManuallyOpen(true);
      return;
    }

    setIsManuallyOpen(false);
  };

  const getContentState = (): CityPopoverContentState => {
    if (citiesQuery.isError) {
      return {
        type: "cities-error",
        message: citiesQuery.error.message,
        isRetrying: citiesQuery.isFetching,
        onRetry: () => void citiesQuery.refetch(),
      };
    }

    if (citiesQuery.isPending) {
      return { type: "cities-loading" };
    }

    const cities = citiesQuery.data;
    if (!cities?.length) {
      return { type: "cities-empty" };
    }

    if (mode === VIEW_MODES.CONFIRM && nearestCity) {
      return {
        type: "confirm-city",
        city: nearestCity,
        onConfirm: () => handleSelectCity(nearestCity.id),
        onReject: () => setMode(VIEW_MODES.LIST),
      };
    }

    if (locationStatus === "loading") {
      return { type: "location-loading" };
    }

    return {
      type: "select-city",
      cities,
      selectedCityId: selectedCity?.id ?? null,
      locationError: locationStatus === "error",
      onSelect: (city) => handleSelectCity(city.id),
    };
  };

  const contentState = getContentState();

  return (
    <CityPopover
      open={isOpen}
      mode={mode}
      cityName={selectedCity?.name}
      onOpenChange={handleOpenChange}
    >
      <CityPopoverContent state={contentState} />
    </CityPopover>
  );
};
