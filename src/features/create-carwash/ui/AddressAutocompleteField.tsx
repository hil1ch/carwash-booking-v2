import { useEffect, useRef, useState } from "react";
import { GeoapifyGeocoderAutocomplete } from "@geoapify/react-geocoder-autocomplete";
import type { FormInstance } from "antd";
import type { CityDto } from "../../../shared/api/generated";

interface IAddressAutocomplete {
  id?: string;
  selectedCity: CityDto;
  address: string;
  form: FormInstance;
}

export const AddressAutocompleteField = ({
  id,
  selectedCity,
  address,
  form,
}: IAddressAutocomplete) => {
  const [inputValue, setInputValue] = useState(address);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const input = containerRef.current?.querySelector("input");
    if (input && id) {
      input.id = id;
    }
  }, [id]);

  return (
    <div ref={containerRef} className="address-geocoder">
      <GeoapifyGeocoderAutocomplete
        value={inputValue}
        lang="ru"
        placeholder="Начните вводить адрес..."
        filterByCountryCode={["ru"]}
        biasByProximity={{
          lat: selectedCity.latitude,
          lon: selectedCity.longitude,
        }}
        preprocessHook={(query) => `${query}, ${selectedCity.name}`}
        onUserInput={(input) => {
          form.setFieldsValue({
            address: input,
            latitude: undefined,
            longitude: undefined,
          });
        }}
        placeSelect={(feature) => {
          const properties = feature?.properties;

          if (
            typeof properties?.formatted !== "string" ||
            typeof properties?.lat !== "number" ||
            typeof properties?.lon !== "number"
          ) {
            return;
          }

          setInputValue(properties.formatted);
          form.setFieldsValue({
            address: properties.formatted,
            latitude: properties.lat,
            longitude: properties.lon,
          });
        }}
      />
    </div>
  );
};
