import type { UploadFile } from "antd";
import type { Dayjs } from "dayjs";
import type {
  WorkingDay,
  WashWay,
} from "../../../entities/carwash/model/types";

export type CreateCarwashFormValues = {
  name: string;
  cityId: string;
  address: string;
  latitude?: number;
  longitude?: number;
  washWays: WashWay[];
  washingBayCount: number;
  workingDays: WorkingDay[];
  openingTime: Dayjs;
  closingTime: Dayjs;
  breaks?: { start: Dayjs; end: Dayjs }[];
  description?: string;
  phone: string;
  email: string;
  photos: UploadFile[];
};
