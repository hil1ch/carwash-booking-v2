import { Form, Checkbox } from "antd";
import { UICheckboxGroup } from "../../../shared/ui/UICheckboxGroup";
import { WASH_WAYS_OPTIONS } from "../../filters/model/options";

export const WashWaysField = () => {
  return (
    <Form.Item
      name="washWays"
      rules={[{ required: true, message: "Выберите способы мойки" }]}
      className="mb-0!"
      layout="vertical"
      htmlFor={undefined}
      label={
        <span id="wash-ways-label" className="text-base font-semibold">
          Способы мойки
        </span>
      }
    >
      <UICheckboxGroup
        aria-labelledby="wash-ways-label"
        className="flex flex-wrap gap-2 w-full"
      >
        {WASH_WAYS_OPTIONS.map(({ label, value }) => (
          <Checkbox
            key={value}
            value={value}
            className="m-0! rounded-md! border border-gray-200 px-4! py-2!"
          >
            {label}
          </Checkbox>
        ))}
      </UICheckboxGroup>
    </Form.Item>
  );
};
