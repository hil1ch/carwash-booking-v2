import { useEffect, useRef } from "react";
import { GeoapifyGeocoderAutocomplete } from "@geoapify/react-geocoder-autocomplete";
import type { FormInstance } from "antd";
import type { CityDto } from "../../../shared/api/generated";
import type { CreateCarwashFormValues } from "../model/types";

interface IAddressAutocomplete {
  id?: string;
  value?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
  selectedCity: CityDto;
  form: FormInstance<CreateCarwashFormValues>;
}

export const AddressAutocompleteField = ({
  id,
  value = "",
  selectedCity,
  form,
  "aria-invalid": ariaInvalid,
  "aria-describedby": ariaDescribedBy,
}: IAddressAutocomplete) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const input = containerRef.current?.querySelector("input");
    if (!input) return;
    if (id) input.id = id;
    if (ariaInvalid) input.setAttribute("aria-invalid", String(ariaInvalid));
    else input.removeAttribute("aria-invalid");
    if (ariaDescribedBy)
      input.setAttribute("aria-describedby", ariaDescribedBy);
    else input.removeAttribute("aria-describedby");
  }, [id, ariaInvalid, ariaDescribedBy]);

  const updateText = (address: string) => {
    form.setFieldsValue({ address, latitude: undefined, longitude: undefined });
  };

  return (
    <div ref={containerRef} className="address-geocoder">
      <GeoapifyGeocoderAutocomplete
        value={value}
        lang="ru"
        placeholder="Начните вводить адрес..."
        filterByCountryCode={["ru"]}
        filterByCircle={{
          lat: selectedCity.latitude,
          lon: selectedCity.longitude,
          radiusMeters: 50000,
        }}
        biasByProximity={{
          lat: selectedCity.latitude,
          lon: selectedCity.longitude,
        }}
        preprocessHook={(query) => `${query}, ${selectedCity.name}`}
        onUserInput={updateText}
        placeSelect={(feature) => {
          if (!feature) {
            updateText("");
            return;
          }

          const { formatted, lat, lon } = feature.properties ?? {};
          if (
            typeof formatted !== "string" ||
            typeof lat !== "number" ||
            typeof lon !== "number"
          ) {
            updateText(typeof formatted === "string" ? formatted : value);
            return;
          }

          form.setFieldsValue({
            address: formatted,
            latitude: lat,
            longitude: lon,
          });
        }}
      />
    </div>
  );
};
