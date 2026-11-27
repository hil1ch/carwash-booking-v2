import { Check } from "lucide-react";
import classNames from "classnames";
import type { City } from "../../../entities/city";

type CityListProps = {
  cities: City[];
  selectedCityId: number | null;
  onSelect: (city: City) => void;
};

export const CityList = ({
  cities,
  selectedCityId,
  onSelect,
}: CityListProps) => (
  <div>
    <h2 className="mb-4 text-lg font-semibold">Выбор города</h2>
    <fieldset className="flex max-h-[60vh] flex-col gap-1 overflow-y-auto">
      <legend className="sr-only">Доступные города</legend>
      {cities.map((city) => {
        const isSelected = city.id === selectedCityId;

        return (
          <label
            key={city.id}
            className={classNames(
              "flex w-full cursor-pointer items-center justify-between rounded-lg px-4 py-3 text-left transition-colors focus-within:outline-2 focus-within:outline-blue-600",
              isSelected
                ? "bg-blue-50 font-medium text-blue-700"
                : "text-gray-700 hover:bg-gray-100",
            )}
          >
            <input
              type="radio"
              name="selected-city"
              value={city.id}
              checked={isSelected}
              onChange={() => onSelect(city)}
              className="sr-only"
            />
            <span>{city.name}</span>
            {isSelected && (
              <Check size={18} aria-hidden="true" />
            )}
          </label>
        );
      })}
    </fieldset>
  </div>
);
