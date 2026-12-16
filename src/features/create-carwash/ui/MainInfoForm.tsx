import { Form, Input } from "antd";
import { UIInput } from "../../../shared/ui/UIInput";
import { UITextArea } from "../../../shared/ui/UITextArea";
import { WorkingDaysField } from "./WorkingDaysField";
import { WorkingHoursField } from "./WorkingHoursField";
import { WashWaysField } from "./WashWaysField";
import { UISelect } from "../../../shared/ui/UISelect";
import { useCitiesQuery } from "../../../entities/city";
import { UIInputNumber } from "../../../shared/ui/UIInputNumber";
import { AddressAutocompleteField } from "./AddressAutocompleteField";
import type { CreateCarwashFormValues } from "../model/types";

export const MainInfoForm = () => {
  const citiesQuery = useCitiesQuery();

  const form = Form.useFormInstance<CreateCarwashFormValues>();
  const cityId = Form.useWatch("cityId", form);
  const selectedCity = citiesQuery.data?.find(
    (city) => String(city.id) === String(cityId),
  );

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
            message: "Пожалуйста, выберите город автомойки",
          },
        ]}
        className="mb-0!"
        layout="vertical"
        label={<span className="text-base font-semibold">Город автомойки</span>}
      >
        <UISelect
          loading={citiesQuery.isPending}
          onChange={() => {
            form.setFieldsValue({
              address: "",
              latitude: undefined,
              longitude: undefined,
            });
          }}
          options={citiesQuery.data?.map((city) => ({
            value: String(city.id),
            label: city.name,
          }))}
          placeholder="Начните вводить название города..."
          size="large"
          showSearch={{ optionFilterProp: "label" }}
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
          {
            validator: async (_, value?: string) => {
              if (!value?.trim()) return;
              const { latitude, longitude } = form.getFieldsValue(true);
              if (
                !selectedCity ||
                !Number.isFinite(latitude) ||
                !Number.isFinite(longitude)
              ) {
                throw new Error(
                  "Выберите адрес из подсказок, чтобы определить координаты.",
                );
              }
            },
          },
        ]}
        name="address"
        className="w-full mb-0!"
        layout="vertical"
      >
        {selectedCity ? (
          <AddressAutocompleteField
            key={selectedCity.id}
            selectedCity={selectedCity}
            form={form}
          />
        ) : (
          <UIInput disabled placeholder="Сначала выберите город" />
        )}
      </Form.Item>
      <Form.Item name="latitude" hidden>
        <Input type="hidden" />
      </Form.Item>
      <Form.Item name="longitude" hidden>
        <Input type="hidden" />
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
            type: "integer",
            min: 1,
            message: "Укажите целое число моечных постов от 1",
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
