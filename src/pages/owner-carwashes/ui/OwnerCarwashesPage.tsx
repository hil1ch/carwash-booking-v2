import { Divider, message } from "antd";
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
import {
  useCarwashesByOwnerQuery,
  useCreateCarwashMutation,
} from "../../../entities/carwash/model/queries";
import { useState } from "react";
import type { CarwashId } from "../../../entities/carwash/model/types";
import { useCitiesQuery } from "../../../entities/city";
import { prepareCarwashPhotos } from "../../../features/create-carwash/model/prepareCarwashPhotos";
import type { CreateCarwashFormValues } from "../../../features/create-carwash/model/types";

export const OwnerCarwashesPage = () => {
  const [messageApi, messageContextHolder] = message.useMessage();
  const serviceModal = useDisclosure();
  const [selectedCarwashId, setSelectedCarwashId] = useState<CarwashId>();
  const [isPreparingPhotos, setIsPreparingPhotos] = useState(false);

  const { data: session, isPending: isSessionPending } = useCurrentSession();
  const ownerId = session?.ownerId;

  const {
    current,
    closeModal,
    handleAction,
    goBack,
    form,
    isModalOpen,
    openModal,
  } = useCreateCarwashForm();

  const { data: carwashesByOwner = [] } = useCarwashesByOwnerQuery(
    ownerId ?? null,
  );
  const citiesQuery = useCitiesQuery();
  const createCarwashMutation = useCreateCarwashMutation();
  const carwashOptions = carwashesByOwner.map((carwash) => ({
    label: carwash.name,
    value: carwash.id,
  }));

  const selectedCarwash =
    carwashesByOwner.find((carwash) => carwash.id === selectedCarwashId) ??
    carwashesByOwner[0];

  const handleCreateCarwash = async (values: CreateCarwashFormValues) => {
    if (!ownerId) {
      messageApi.error("Не удалось определить владельца автомойки");
      return;
    }

    const city = citiesQuery.data?.find(
      (item) => String(item.id) === String(values.cityId),
    );
    if (!city) {
      messageApi.error("Выберите город из списка и попробуйте снова");
      return;
    }

    const formValues = form.getFieldsValue(true);
    const latitude = values.latitude ?? formValues.latitude;
    const longitude = values.longitude ?? formValues.longitude;
    if (
      typeof latitude !== "number" ||
      !Number.isFinite(latitude) ||
      typeof longitude !== "number" ||
      !Number.isFinite(longitude) ||
      !values.address.trim()
    ) {
      messageApi.error(
        "Выберите адрес из подсказок, чтобы определить координаты",
      );
      return;
    }

    try {
      setIsPreparingPhotos(true);
      const images = await prepareCarwashPhotos(values.photos);
      const created = await createCarwashMutation.mutateAsync({
        cityId: String(city.id),
        ownerId,
        name: values.name.trim(),
        ...(values.description?.trim()
          ? { description: values.description.trim() }
          : {}),
        image: images,
        washWays: values.washWays,
        isFavorite: false,
        services: [],
        reviews: [],
        washingBayCount: values.washingBayCount,
        location: {
          city: city.name,
          address: values.address.trim(),
          latitude,
          longitude,
        },
        phone: values.phone.trim(),
        email: values.email.trim(),
        workingDays: values.workingDays,
        openingTime: values.openingTime.format("HH:mm"),
        closingTime: values.closingTime.format("HH:mm"),
        breaks: (values.breaks ?? []).map(({ start, end }) => ({
          start: start.format("HH:mm"),
          end: end.format("HH:mm"),
        })),
      });

      setSelectedCarwashId(created.id);
      closeModal();
      messageApi.success("Автомойка добавлена в ваш список");
    } catch (error) {
      messageApi.error(
        error instanceof Error
          ? error.message
          : "Не удалось создать автомойку. Попробуйте ещё раз.",
      );
    } finally {
      setIsPreparingPhotos(false);
    }
  };

  // const servicesByCarwash = selectedCarwash?.services ?? [];

  return (
    <>
      {messageContextHolder}
      <h1 className="text-xl font-semibold mb-5">Мои автомойки</h1>
      <p className="text-sm text-gray-500">
        Управление автомойками, услугами и ценами на них
      </p>
      <div className="flex items-center justify-between my-5">
        <UISelect
          size="large"
          options={carwashOptions}
          className="w-55 text-left"
          value={selectedCarwash?.id}
          onChange={setSelectedCarwashId}
        />
        <UIButton
          iconStart={<Plus size={20} />}
          onClick={openModal}
          disabled={!ownerId}
        >
          Добавить автомойку
        </UIButton>
      </div>
      {!isSessionPending && !ownerId && (
        <p role="status">
          Не удалось определить владельца. Войдите в аккаунт, чтобы добавить
          автомойку.
        </p>
      )}
      {selectedCarwash && (
        <>
          <div className="flex items-stretch gap-3">
            <img
              alt="Изображение автомойки"
              src={selectedCarwash.image[0] ?? carwashImg}
              className="h-24 w-32 shrink-0 rounded-lg object-cover"
            />
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-base">
                {selectedCarwash.name}
              </span>
              <div className="flex items-center gap-2 text-gray-500">
                <MapPinIcon size={14} />
                <span className="text-sm">
                  {selectedCarwash.location.address}
                </span>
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
        </>
      )}

      {isModalOpen && (
        <CreateCarwashModal
          isModalOpen={isModalOpen}
          current={current}
          closeModal={closeModal}
          handleAction={handleAction}
          goBack={goBack}
          form={form}
          onFinish={handleCreateCarwash}
          isSubmitting={isPreparingPhotos || createCarwashMutation.isPending}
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
