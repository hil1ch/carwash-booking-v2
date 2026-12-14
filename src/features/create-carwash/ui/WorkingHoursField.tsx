import { Form, TimePicker } from "antd";
import type { Dayjs } from "dayjs";
import { Plus, Trash2 } from "lucide-react";
import { UIButton } from "../../../shared/ui/UIButton";

const minutes = (time: Dayjs) => time.hour() * 60 + time.minute();
const minutesAfterOpening = (time: Dayjs, opening: Dayjs) =>
  (minutes(time) - minutes(opening) + 24 * 60) % (24 * 60);

export const WorkingHoursField = () => {
  const form = Form.useFormInstance();
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Form.Item
          name="openingTime"
          rules={[{ required: true, message: "Укажите время открытия" }]}
          className="mb-0!"
          layout="vertical"
          label={<span className="text-base font-semibold">Открытие</span>}
        >
          <TimePicker
            format="HH:mm"
            minuteStep={15}
            className="w-full"
            placeholder="Время открытия"
            size="large"
          />
        </Form.Item>
        <Form.Item
          name="closingTime"
          dependencies={["openingTime"]}
          rules={[
            { required: true, message: "Укажите время закрытия" },
            ({ getFieldValue }) => ({
              validator: async (_, closing?: Dayjs | null) => {
                const opening: Dayjs | undefined = getFieldValue("openingTime");
                if (
                  opening &&
                  closing &&
                  minutes(opening) === minutes(closing)
                ) {
                  throw new Error(
                    "Время открытия и закрытия должны различаться",
                  );
                }
              },
            }),
          ]}
          className="mb-0!"
          layout="vertical"
          label={<span className="text-base font-semibold">Закрытие</span>}
        >
          <TimePicker
            format="HH:mm"
            minuteStep={15}
            className="w-full"
            placeholder="Время закрытия"
            size="large"
          />
        </Form.Item>
      </div>
      <Form.List
        name="breaks"
        rules={[
          {
            validator: async (_, breaks?: { start?: Dayjs; end?: Dayjs }[]) => {
              const opening: Dayjs | undefined =
                form.getFieldValue("openingTime");
              if (!opening || !breaks || breaks.length < 2) return;
              const ranges = breaks
                .flatMap((entry) =>
                  entry?.start && entry.end
                    ? [
                        {
                          start: minutesAfterOpening(entry.start, opening),
                          end: minutesAfterOpening(entry.end, opening),
                        },
                      ]
                    : [],
                )
                .sort((first, second) => first.start - second.start);
              if (
                ranges.some(
                  (range, index) =>
                    index > 0 && range.start < ranges[index - 1].end,
                )
              ) {
                throw new Error("Перерывы не должны пересекаться");
              }
            },
          },
        ]}
      >
        {(fields, { add, remove }, { errors }) => (
          <div className="flex flex-col gap-3">
            {fields.map((field, index) => (
              <div
                key={field.key}
                className="flex flex-col items-start gap-3 sm:flex-row sm:items-end"
              >
                <Form.Item
                  name={[field.name, "start"]}
                  rules={[
                    { required: true, message: "Укажите начало перерыва" },
                  ]}
                  className="mb-0! w-full"
                  label={index === 0 ? "Перерыв с" : undefined}
                >
                  <TimePicker
                    format="HH:mm"
                    minuteStep={15}
                    className="w-full"
                    placeholder="Начало"
                  />
                </Form.Item>
                <Form.Item
                  name={[field.name, "end"]}
                  dependencies={[
                    "openingTime",
                    "closingTime",
                    ["breaks", field.name, "start"],
                  ]}
                  rules={[
                    { required: true, message: "Укажите окончание перерыва" },
                    ({ getFieldValue }) => ({
                      validator: async (_, end?: Dayjs | null) => {
                        const opening: Dayjs | undefined =
                          getFieldValue("openingTime");
                        const closing: Dayjs | undefined =
                          getFieldValue("closingTime");
                        const start: Dayjs | undefined = getFieldValue([
                          "breaks",
                          field.name,
                          "start",
                        ]);
                        if (
                          !opening ||
                          !closing ||
                          !start ||
                          !end ||
                          minutes(opening) === minutes(closing)
                        )
                          return;

                        const startOffset = minutesAfterOpening(start, opening);
                        const endOffset = minutesAfterOpening(end, opening);
                        if (
                          startOffset >= endOffset ||
                          endOffset > minutesAfterOpening(closing, opening)
                        ) {
                          throw new Error(
                            "Перерыв должен начинаться до окончания и входить в часы работы",
                          );
                        }
                      },
                    }),
                  ]}
                  className="mb-0! w-full"
                  label={index === 0 ? "Перерыв до" : undefined}
                >
                  <TimePicker
                    format="HH:mm"
                    minuteStep={15}
                    className="w-full"
                    placeholder="Окончание"
                  />
                </Form.Item>
                <UIButton
                  type="text"
                  danger
                  aria-label="Удалить перерыв"
                  icon={<Trash2 size={18} />}
                  onClick={() => remove(field.name)}
                  className="shrink-0"
                />
              </div>
            ))}
            <Form.ErrorList errors={errors} />
            <UIButton
              type="dashed"
              icon={<Plus size={16} />}
              onClick={() => add()}
              className="self-start"
            >
              Добавить перерыв
            </UIButton>
          </div>
        )}
      </Form.List>
    </>
  );
};
