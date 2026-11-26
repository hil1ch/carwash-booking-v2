import { useQuery } from "@tanstack/react-query";
import { getCities } from "../../../shared/api/generated";

export const cityQueryKeys = {
  all: ["cities"] as const,
};

export const useCitiesQuery = () =>
  useQuery({
    queryKey: cityQueryKeys.all,
    queryFn: ({ signal }) => getCities(signal),
  });
