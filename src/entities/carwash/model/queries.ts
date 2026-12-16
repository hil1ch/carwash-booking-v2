import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getCarwashes,
  getCarwashesByCityId,
  getCarwashById,
  getCarwashesByOwnerId,
} from "../../../shared/api/generated";
import { createCarwash } from "../../../shared/api/generated";
import type { Carwash, CarwashId } from "./types";

export const carwashQueryKeys = {
  all: ["carwashes"] as const,
  byCity: (cityId: string | null) =>
    [...carwashQueryKeys.all, "city", cityId] as const,
  detail: (id: CarwashId | undefined) =>
    [...carwashQueryKeys.all, "detail", id] as const,
  byOwner: (ownerId: string | null) =>
    [...carwashQueryKeys.all, "owner", ownerId] as const,
};

export const useCarwashesQuery = () => {
  const query = useQuery({
    queryKey: carwashQueryKeys.all,
    queryFn: ({ signal }) => getCarwashes(signal),
  });

  return query;
};

export const useCarwashesByOwnerQuery = (ownerId: string | null) => {
  const query = useQuery({
    queryKey: carwashQueryKeys.byOwner(ownerId),
    queryFn: ({ signal }) => {
      if (ownerId === null) {
        throw new Error("Пользователь не найден");
      }

      return getCarwashesByOwnerId(ownerId, signal);
    },

    enabled: Boolean(ownerId),
  });

  return query;
};

export const useCarwashesByCityQuery = (cityId: string | null) => {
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
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCarwash,
    retry: false,
    onSuccess: async (created) => {
      await queryClient.cancelQueries({
        queryKey: carwashQueryKeys.byOwner(created.ownerId),
        exact: true,
      });
      queryClient.setQueryData<Carwash[]>(
        carwashQueryKeys.byOwner(created.ownerId),
        (previous) => {
          if (!previous) return [created];
          return previous.some(({ id }) => id === created.id)
            ? previous.map((carwash) =>
                carwash.id === created.id ? created : carwash,
              )
            : [...previous, created];
        },
      );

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
      void queryClient.invalidateQueries({
        queryKey: carwashQueryKeys.byOwner(created.ownerId),
      });
      if (created.cityId) {
        void queryClient.invalidateQueries({
          queryKey: carwashQueryKeys.byCity(created.cityId),
        });
      }
    },
  });
};
