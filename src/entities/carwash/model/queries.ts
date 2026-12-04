import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getCarwashes,
  getCarwashesByCityId,
  getCarwashById,
} from "../../../shared/api/generated";
import { useCarwashes } from "./carwashes.store";
import type { CarwashId } from "./types";

export const carwashQueryKeys = {
  all: ["carwashes"] as const,
  byCity: (cityId: string | null) =>
    [...carwashQueryKeys.all, "city", cityId] as const,
  detail: (id: CarwashId | undefined) =>
    [...carwashQueryKeys.all, "detail", id] as const,
};

export const useCarwashesQuery = () => {
  const setCarwashes = useCarwashes((state) => state.setCarwashes);
  const query = useQuery({
    queryKey: carwashQueryKeys.all,
    queryFn: ({ signal }) => getCarwashes(signal),
  });

  useEffect(() => {
    if (query.data) {
      setCarwashes(query.data);
    }
  }, [query.data, setCarwashes]);

  return query;
};

export const useCarwashesByCityQuery = (cityId: string | null) => {
  const setCarwashes = useCarwashes((state) => state.setCarwashes);
  const query = useQuery({
    queryKey: carwashQueryKeys.byCity(cityId),
    queryFn: ({ signal }) => {
      if (cityId === null) {
        throw new Error("Не выбран город");
      }

      return getCarwashesByCityId(cityId, signal);
    },
    enabled: cityId !== null,
  });

  useEffect(() => {
    if (query.data) {
      setCarwashes(query.data);
    }
  }, [query.data, setCarwashes]);

  return query;
};

export const useCarwashQuery = (id: CarwashId | undefined) =>
  useQuery({
    queryKey: carwashQueryKeys.detail(id),
    queryFn: ({ signal }) => {
      if (id === undefined) {
        throw new Error("Не указан идентификатор автомойки");
      }

      return getCarwashById(id, signal);
    },
    enabled: id !== undefined,
  });
