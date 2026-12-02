import { Form } from "antd";
import { useState } from "react";
import { useDisclosure } from "../../../shared/lib/useDisclosure";
import type { CreateCarwashFormValues } from "./types";

const START_STEP = 0;
const LAST_STEP = 2;
const STEP_FIELDS: string[][] = [
  [
    "name",
    "cityId",
    "address",
    "washWays",
    "washingBayCount",
    "workingDays",
    "openingTime",
    "closingTime",
    "breaks",
    "description",
  ],
  ["phone", "email"],
  [],
];

const isValidationError = (error: unknown): boolean =>
  typeof error === "object" && error !== null && "errorFields" in error;

export const useCreateCarwashForm = () => {
  const [current, setCurrent] = useState(START_STEP);
  const modal = useDisclosure();
  const [form] = Form.useForm<CreateCarwashFormValues>();

  const closeModal = () => {
    form.resetFields();
    setCurrent(START_STEP);
    modal.close();
  };

  const goBack = () => {
    setCurrent((step) => Math.max(step - 1, START_STEP));
  };

  const handleAction = async () => {
    if (current === LAST_STEP) {
      form.submit();
      return;
    }

    try {
      await form.validateFields(STEP_FIELDS[current]);
      setCurrent((step) => Math.min(step + 1, LAST_STEP));
    } catch (error) {
      if (!isValidationError(error)) {
        console.error("Не удалось проверить поля текущего шага", error);
      }
    }
  };

  return {
    current,
    form,
    isModalOpen: modal.isOpen,
    openModal: modal.open,
    closeModal,
    goBack,
    handleAction,
  };
};
