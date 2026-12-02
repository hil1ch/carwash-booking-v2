import { apiRequest } from "./httpClient";

export type WorkingDay =
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday"
  | "sunday";

export type ServiceCategory =
  | "body"
  | "salon"
  | "complex"
  | "polishing"
  | "protection"
  | "engine";

export type Service = {
  id: number;
  name: string;
  category: ServiceCategory;
  description: string;
  price: number;
  durationMinutes: number;
  isActive: boolean;
};

export type CarwashLocation = {
  city: string;
  address: string;
  latitude: number;
  longitude: number;
};

export type CityDto = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
};

export type CarwashBreak = {
  start: string;
  end: string;
};

export type WashWay = "Ручная" | "Автоматическая" | "Самообслуживание";

export type CarwashReview = {
  id: string;
  name?: string;
  image?: string;
  rating: number;
  text: string;
  user: string; // После реализации авторизации заменить на type User
  date?: string;
  tags?: string[];
};

export type CarwashId = number | string;

export type ICarwashDto = {
  id: CarwashId;
  cityId?: number;
  ownerId: number;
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

export type ICreateCarwashDto = {
  cityId: number;
  ownerId: number;
  name: string;
  description?: string;
  price?: number;
  image: string[];
  washWays: WashWay[];
  isFavorite: boolean;
  services: Service[];
  reviews: CarwashReview[];
  washingBayCount: number;
  location: CarwashLocation;
  phone: string;
  email: string;
  workingDays: WorkingDay[];
  openingTime: string;
  closingTime: string;
  breaks: CarwashBreak[];
};

export type ICreatedCarwashDto = ICarwashDto;

export type IUpdateCarwashDto = {
  cityId: number;
  name: string;
  description: string;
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

export const getCarwashes = (signal?: AbortSignal): Promise<ICarwashDto[]> =>
  apiRequest<ICarwashDto[]>("/carwashes", { signal });

export const getCities = (signal?: AbortSignal): Promise<CityDto[]> =>
  apiRequest<CityDto[]>("/cities", { signal });

export const getCarwashesByCityId = (
  cityId: number,
  signal?: AbortSignal,
): Promise<ICarwashDto[]> =>
  apiRequest<ICarwashDto[]>(`/carwashes?cityId=${cityId}`, { signal });

export const getCarwashesByOwnerId = (
  ownerId: number,
  signal?: AbortSignal,
): Promise<ICarwashDto[]> =>
  apiRequest<ICarwashDto[]>(`/carwashes?ownerId=${ownerId}`, { signal });

export const getCarwashById = (
  id: CarwashId,
  signal?: AbortSignal,
): Promise<ICarwashDto> =>
  apiRequest<ICarwashDto>(`/carwashes/${encodeURIComponent(id)}`, { signal });

export const createCarwash = (
  createCarwashDto: ICreateCarwashDto,
): Promise<ICreatedCarwashDto> =>
  apiRequest<ICreatedCarwashDto>("/carwashes", {
    method: "POST",
    body: JSON.stringify(createCarwashDto),
  });
