import { UIButton } from "../../../shared/ui/UIButton";

type CityConfirmProps = {
  city: string;
  onConfirm: () => void;
  onReject: () => void;
};

export const CityConfirm = ({
  city,
  onConfirm,
  onReject,
}: CityConfirmProps) => (
  <div className="flex flex-col items-center gap-4 py-2 text-center">
    <h2 className="text-lg font-semibold">Подтвердите город</h2>
    <p className="text-gray-600">
      Ближайший к вам город: <strong className="text-gray-900">{city}</strong>
    </p>
    <div className="flex justify-center gap-3">
      <UIButton onClick={onConfirm}>Да, верно</UIButton>
      <UIButton type="default" onClick={onReject}>
        Выбрать другой
      </UIButton>
    </div>
  </div>
);
