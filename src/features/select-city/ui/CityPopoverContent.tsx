import { Spin } from "antd";

import { UIButton } from "../../../shared/ui/UIButton";
import { CityConfirm } from "./CityConfirm";
import { CityList } from "./CityList";
import type { CityPopoverContentState } from "../model/types";

type CityPopoverContentProps = {
  state: CityPopoverContentState;
};

export const CityPopoverContent = ({ state }: CityPopoverContentProps) => {
  switch (state.type) {
    case "cities-loading":
      return (
        <div
          className="flex min-h-40 min-w-72 items-center justify-center"
          role="status"
          aria-label="Загружаем города"
        >
          <Spin />
        </div>
      );
    case "cities-error":
      return (
        <div className="flex min-w-72 flex-col gap-3" role="alert">
          <p>Не удалось загрузить города: {state.message}</p>
          <UIButton
            type="default"
            onClick={state.onRetry}
            disabled={state.isRetrying}
          >
            Повторить
          </UIButton>
        </div>
      );
    case "cities-empty":
      return <p>Список городов пока пуст.</p>;
    case "location-loading":
      return (
        <div
          className="flex min-h-40 min-w-72 items-center justify-center"
          role="status"
          aria-label="Определяем ближайший город"
        >
          <Spin />
        </div>
      );
    case "confirm-city":
      return (
        <CityConfirm
          city={state.city.name}
          onConfirm={state.onConfirm}
          onReject={state.onReject}
        />
      );
    case "select-city":
      return (
        <div className="min-w-72">
          {state.locationError && (
            <p className="mb-3 text-sm text-gray-600" role="status">
              Не удалось определить местоположение. Выберите город вручную.
            </p>
          )}
          <CityList
            cities={state.cities}
            selectedCityId={state.selectedCityId}
            onSelect={state.onSelect}
          />
        </div>
      );
  }
};
