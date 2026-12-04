import { Divider } from "antd";
import { UIButton } from "../../../shared/ui/UIButton";
import { UISelect } from "../../../shared/ui/UISelect";
import { MapPinIcon, Pencil, Plus } from "lucide-react";
import carwashImg from "../assets/carwash-example.webp";
import { ServicesTable } from "./ServicesTable";
import { CreateCarwashModal } from "../../../features/create-carwash";
import { useCreateCarwashForm } from "../../../features/create-carwash/model/useCreateCarwashForm";
import { CreateServiceModal } from "../../../features/service";
import { useDisclosure } from "../../../shared/lib/useDisclosure";
import { useCurrentSession } from "../../../entities/session";
import { useCarwashesQuery } from "../../../entities/carwash/model/queries";
import { useState } from "react";
// import type { ICreateCarwashDto } from "../../../shared/api/generated";

export const OwnerCarwashesPage = () => {
  const serviceModal = useDisclosure();
  const [selectedCarwashId, setSelectedCarwashId] = useState<string | number>();

  const {
    current,
    closeModal,
    handleAction,
    goBack,
    form,
    isModalOpen,
    openModal,
  } = useCreateCarwashForm();

  const { data: carwashes = [] } = useCarwashesQuery();
  const { data: session } = useCurrentSession();
  const ownerId = session?.ownerId;

  const filteredCarwashes = carwashes.filter(
    (carwash) => carwash.ownerId === ownerId,
  );

  const carwashesByOwner = filteredCarwashes.map((carwash) => ({
    label: carwash.name,
    value: carwash.id,
  }));

  const activeCarwashId = selectedCarwashId ?? filteredCarwashes[0]?.id;
  const selectedCarwash = filteredCarwashes.find(
    (carwash) => carwash.id === activeCarwashId,
  );

  return (
    <>
      <h1 className="text-xl font-semibold mb-5">Мои автомойки</h1>
      <p className="text-sm text-gray-500">
        Управление автомойками, услугами и ценами на них
      </p>
      <div className="flex items-center justify-between my-5">
        {/* <Sort placeholder="Выбор автомойки" /> Вернуть после добавления реальных данных */}
        <UISelect
          size="large"
          options={carwashesByOwner}
          className="w-55 text-left"
          value={selectedCarwashId ?? carwashesByOwner[0]?.value}
          onChange={setSelectedCarwashId}
        />
        <UIButton iconStart={<Plus size={20} />} onClick={openModal}>
          Добавить автомойку
        </UIButton>
      </div>
      <div className="flex items-stretch gap-3">
        <img
          alt="Изображение автомойки"
          src={selectedCarwash?.image[0] ?? carwashImg}
          className="max-w-32 h-auto rounded-lg"
        />
        <div className="flex flex-col gap-1">
          <span className="font-semibold text-base">
            {selectedCarwash?.name}
          </span>
          <div className="flex items-center gap-2 text-gray-500">
            <MapPinIcon size={14} />
            <span className="text-sm">{selectedCarwash?.location.address}</span>
          </div>
          <UIButton
            type="link"
            className="self-start p-0! text-sm! mt-auto"
            iconStart={<Pencil size={14} />}
          >
            Редактировать
          </UIButton>
        </div>
      </div>
      <Divider />
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold">Услуги</h3>
        <UIButton
          type="default"
          iconStart={<Plus size={20} />}
          onClick={serviceModal.open}
        >
          Добавить услугу
        </UIButton>
      </div>
      <ServicesTable />

      {isModalOpen && (
        <CreateCarwashModal
          isModalOpen={isModalOpen}
          current={current}
          closeModal={closeModal}
          handleAction={handleAction}
          goBack={goBack}
          form={form}
        />
      )}

      {serviceModal.isOpen && (
        <CreateServiceModal
          isServiceModalOpen={serviceModal.isOpen}
          onClose={serviceModal.close}
        />
      )}
    </>
  );
};
