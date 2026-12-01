import { Form } from "antd";
import { UIInput } from "../../../shared/ui/UIInput";
import { UITextArea } from "../../../shared/ui/UITextArea";
import { WorkingDaysField } from "./WorkingDaysField";
import { WorkingHoursField } from "./WorkingHoursField";
import { WashWaysField } from "./WashWaysField";
import { UISelect } from "../../../shared/ui/UISelect";
import { useCitiesQuery } from "../../../entities/city";
import { UIInputNumber } from "../../../shared/ui/UIInputNumber";
import { AddressAutocompleteField } from "./AddressAutocompleteField";

export const MainInfoForm = () => {
  const citiesQuery = useCitiesQuery();

  const form = Form.useFormInstance();
  const cityId = Form.useWatch("cityId");
  const address = Form.useWatch("address", form) ?? "";
  const selectedCity = citiesQuery.data?.find((city) => city.id === cityId);

  return (
    <>
      <Form.Item
        name="name"
        rules={[
          {
            required: true,
            whitespace: true,
            message: "Пожалуйста, введите название автомойки",
          },
        ]}
        className="mb-0!"
        layout="vertical"
        label={
          <span className="text-base font-semibold">Название автомойки</span>
        }
      >
        <UIInput type="text" placeholder="Название автомойки" />
      </Form.Item>
      <Form.Item
        name="cityId"
        rules={[
          {
            required: true,
            whitespace: true,
            message: "Пожалуйста, введите город автомойки",
          },
        ]}
        className="mb-0!"
        layout="vertical"
        label={<span className="text-base font-semibold">Город автомойки</span>}
      >
        <UISelect
          loading={citiesQuery.isPending}
          options={citiesQuery.data?.map((city) => ({
            value: city.id,
            label: city.name,
          }))}
          placeholder="Начните вводить название города..."
          size="large"
          showSearch={{ optionFilterProp: "label" }}
          onChange={() => {
            form.setFieldsValue({
              address: undefined,
              latitude: undefined,
              longitude: undefined,
            });
          }}
        />
      </Form.Item>
      <Form.Item
        label={<span className="text-base font-semibold">Адрес автомойки</span>}
        rules={[
          {
            required: true,
            whitespace: true,
            message: "Пожалуйста, введите адрес автомойки",
          },
        ]}
        name="address"
        className="w-full mb-0!"
        layout="vertical"
      >
        {/* <AutoComplete
          // options={addressSuggestions}
          onSelect={(value, option) => {
            // Сохранить выбранный адрес и его координаты в значениях формы.
          }}
          disabled={!selectedCity}
          className="w-full"
          showSearch={{
            filterOption: false,
            onSearch: (query) => {
              if (selectedCity) {
                //
              }
            },
          }}
        >
          <UIInput
            placeholder={
              selectedCity
                ? "Начните вводить адрес..."
                : "Сначала выберите город"
            }
            className="w-full"
          />
        </AutoComplete> */}
        {selectedCity ? (
          <AddressAutocompleteField
            selectedCity={selectedCity}
            address={address}
            form={form}
          />
        ) : (
          <UIInput disabled placeholder="Сначала выберите город" />
        )}
      </Form.Item>
      <WashWaysField />
      <Form.Item
        label={
          <span className="text-base font-semibold">
            Количество моечных постов
          </span>
        }
        name="washingBayCount"
        className="w-full mb-0!"
        layout="vertical"
        rules={[
          {
            required: true,
            message: "Количество моечных постов должно быть не меньше 1",
          },
        ]}
      >
        <UIInputNumber
          min={1}
          precision={0}
          step={1}
          inputMode="numeric"
          placeholder="0"
        />
      </Form.Item>
      <WorkingDaysField />
      <WorkingHoursField />
      <Form.Item
        label={
          <span className="text-base font-semibold">
            Описание{" "}
            <span className="text-gray-500 font-normal text-sm">
              (необязательно)
            </span>
          </span>
        }
        name="description"
        className="w-full"
        layout="vertical"
      >
        <UITextArea placeholder="Напишите особенности автомойки" />
      </Form.Item>
    </>
  );
};
