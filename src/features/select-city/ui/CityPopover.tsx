import type { ReactNode } from "react";
import { MapPin } from "lucide-react";
import { Popover } from "antd";
import { UIButton } from "../../../shared/ui/UIButton";

type CityPopoverProps = {
  open: boolean;
  mode: "confirm" | "list";
  cityName?: string;
  children: ReactNode;
  onOpenChange: (open: boolean) => void;
};

export const CityPopover = ({
  open,
  mode,
  cityName,
  children,
  onOpenChange,
}: CityPopoverProps) => (
  <Popover
    open={open}
    onOpenChange={onOpenChange}
    content={
      <div
        role="dialog"
        aria-label={
          mode === "confirm" ? "Подтверждение города" : "Выбор города"
        }
      >
        {children}
      </div>
    }
    trigger="click"
    placement="bottom"
  >
    <UIButton
      type="default"
      aria-label="Выбрать город"
      aria-haspopup="dialog"
      aria-expanded={open}
      className="min-w-44 justify-center"
    >
      <MapPin size={18} aria-hidden="true" />
      <span>{cityName ?? "Выберите город"}</span>
    </UIButton>
  </Popover>
);
