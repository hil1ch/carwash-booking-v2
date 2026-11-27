import type { City } from "../../../entities/city";

export type CityPopoverContentState =
  | { type: "cities-loading" }
  | {
      type: "cities-error";
      message: string;
      isRetrying: boolean;
      onRetry: () => void;
    }
  | { type: "cities-empty" }
  | { type: "location-loading" }
  | {
      type: "confirm-city";
      city: City;
      onConfirm: () => void;
      onReject: () => void;
    }
  | {
      type: "select-city";
      cities: City[];
      selectedCityId: number | null;
      locationError: boolean;
      onSelect: (city: City) => void;
    };
