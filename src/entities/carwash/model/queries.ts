import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCarwashes,
  getCarwashesByCityId,
  getCarwashById,
} from "../../../shared/api/generated";
import { useCarwashes } from "./carwashes.store";
import type { Carwash, CarwashId } from "./types";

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

export const useCreateCarwashMutation = () => {
  const createCarwash = useCarwashes((state) => state.createCarwash);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCarwash,
    retry: false,
    onSuccess: async (created) => {
      await queryClient.cancelQueries({
        queryKey: carwashQueryKeys.all,
        exact: true,
      });
      queryClient.setQueryData<Carwash[]>(carwashQueryKeys.all, (previous) => {
        if (!previous) return undefined;
        return previous.some(({ id }) => id === created.id)
          ? previous.map((carwash) =>
              carwash.id === created.id ? created : carwash,
            )
          : [...previous, created];
      });
      
      void queryClient.invalidateQueries({ queryKey: carwashQueryKeys.all });
    },
  });
};
