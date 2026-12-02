import { UIModal } from "../../../shared/ui/UIModal";
import { Form, Steps } from "antd";
import type { FormInstance, FormProps } from "antd";
import { UIButton } from "../../../shared/ui/UIButton";
import { MainInfoForm } from "./MainInfoForm";
import { ContactsForm } from "./ContactsForm";
import { PhotosForm } from "./PhotosForm";
import type { CreateCarwashFormValues } from "../model/types";

interface ICreateCarwashModalProps {
  isModalOpen: boolean;
  current: number;
  closeModal: () => void;
  handleAction: () => void;
  goBack: () => void;
  form: FormInstance<CreateCarwashFormValues>;
  onSubmit?: FormProps<CreateCarwashFormValues>["onFinish"];
}

const LAST_STEP = 2;

export const CreateCarwashModal = ({
  isModalOpen,
  current,
  closeModal,
  handleAction,
  goBack,
  form,
  onSubmit,
}: ICreateCarwashModalProps) => {
  const footer = (
    <div className="flex w-full gap-4">
      <UIButton
        type="default"
        onClick={current === 0 ? closeModal : goBack}
        className="w-full"
      >
        {current === 0 ? "Отмена" : "Назад"}
      </UIButton>
      <UIButton type="primary" onClick={handleAction} className="w-full">
        {current === LAST_STEP
          ? "Добавить автомойку"
          : current === 0
            ? "Продолжить"
            : "Следующий шаг"}
      </UIButton>
    </div>
  );

  return (
    <UIModal
      isModalOpen={isModalOpen}
      setIsModalOpen={(open) => {
        if (!open) closeModal();
      }}
      title="Добавить автомойку"
      footer={footer}
      width={760}
    >
      <Steps
        current={current}
        items={[
          { title: "Основная информация" },
          { title: "Контактные данные" },
          { title: "Фотографии" },
        ]}
        className="my-5!"
      />

      <Form
        form={form}
        className="flex flex-col gap-7 w-full"
        noValidate
        onFinish={onSubmit}
      >
        {current === 0 && <MainInfoForm />}
        {current === 1 && <ContactsForm />}
        {current === 2 && <PhotosForm />}
      </Form>
    </UIModal>
  );
};
