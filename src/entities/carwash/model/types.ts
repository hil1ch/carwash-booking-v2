import type { Service } from "../../service";
import type { CarwashReview } from "../../review";

export type WorkingDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type CarwashLocation = {
  city: string;
  address: string;
  latitude: number;
  longitude: number;
};

export type CarwashBreak = {
  start: string;
  end: string;
};

export type WashWay = "Ручная" | "Автоматическая" | "Самообслуживание";

export type CarwashId = number | string;

export type Carwash = {
  id: CarwashId;
  cityId?: string;
  ownerId: string;
  name: string;
  description?: string;
  price?: number;
  image: string[];
  washWays: WashWay[];
  isFavorite: boolean;
  services: Service[];
  washingBayCount: number;
  location: CarwashLocation;
  phone: string;
  email: string;
  workingDays: WorkingDay[];
  openingTime: string;
  closingTime: string;
  breaks?: CarwashBreak[];
  reviews: CarwashReview[];
};

export type CreateCarwashData = {
  id?: string;
  cityId?: string;
  ownerId: string;
  name: string;
  description?: string;
  price?: number;
  image: string[];
  washWays: WashWay[];
  washingBayCount: number;
  location: CarwashLocation;
  phone: string;
  email: string;
  workingDays: WorkingDay[];
  openingTime: string;
  closingTime: string;
  breaks?: CarwashBreak[];
};

export type UpdateCarwashData = {
  cityId: string;
  name: string;
  description: string;
  price: number;
  image: string[];
  washWays: WashWay[];
  washingBayCount: number;
  location: CarwashLocation;
  phone: string;
  email: string;
  workingDays: WorkingDay[];
  openingTime: string;
  closingTime: string;
  breaks?: CarwashBreak[];
};
