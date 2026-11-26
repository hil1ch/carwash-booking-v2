import { UISelect } from "../../../shared/ui/UISelect";
import { useSelectedCity } from "../../../entities/city";
import { useCitiesQuery } from "../../../entities/city";
import { useNearestCity } from "../../../shared/lib/useNearestCity";

export const SelectCity = () => {
  const citiesQuery = useCitiesQuery();
  const cityId = useSelectedCity((state) => state.cityId);
  const setCityId = useSelectedCity((state) => state.setCityId);
  const { locationError } = useNearestCity(citiesQuery.data);

  return (
    <div className="flex flex-col gap-1">
      <label className="flex items-center gap-2 text-sm">
        <UISelect
          aria-label="Город"
          className="min-w-50 text-left"
          placeholder="Выберите город"
          value={cityId ?? undefined}
          loading={citiesQuery.isPending}
          disabled={citiesQuery.isError || !citiesQuery.data?.length}
          options={citiesQuery.data?.map((city) => ({
            value: city.id,
            label: city.name,
          }))}
          onChange={setCityId}
          size="large"
        />
      </label>
      {citiesQuery.isError && (
        <span role="alert" className="text-xs text-red-600">
          Не удалось загрузить города: {citiesQuery.error.message}
        </span>
      )}
      {locationError && !citiesQuery.isError && (
        <span className="text-xs text-gray-500">
          Не удалось определить местоположение. Выберите город вручную.
        </span>
      )}
    </div>
  );
};
