import { UIModal } from "../../../shared/ui/UIModal";
import { Form, Steps } from "antd";
import type { FormInstance } from "antd";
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
  onFinish: (values: CreateCarwashFormValues) => void;
  isSubmitting?: boolean;
}

export const CreateCarwashModal = ({
  isModalOpen,
  current,
  closeModal,
  handleAction,
  goBack,
  form,
  onFinish,
  isSubmitting = false,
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
      <UIButton
        type="primary"
        onClick={handleAction}
        loading={isSubmitting}
        disabled={isSubmitting}
        className="w-full"
      >
        {current === 2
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

      
      <Form<CreateCarwashFormValues>
        form={form}
        className="w-full"
        noValidate
        onFinish={onFinish}
      >
        <div hidden={current !== 0}>
          <div className="flex w-full flex-col gap-7">
            <MainInfoForm />
          </div>
        </div>
        <div hidden={current !== 1}>
          <div className="flex w-full flex-col gap-7">
            <ContactsForm />
          </div>
        </div>
        <div hidden={current !== 2}>
          <PhotosForm />
        </div>
      </Form>
    </UIModal>
  );
};
