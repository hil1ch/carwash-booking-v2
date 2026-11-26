import { useEffect, useState } from "react";
import type { City } from "../../entities/city";
import { useSelectedCity } from "../../entities/city/model/selected-city.store";

const degreesToRadians = (degrees: number) => (degrees * Math.PI) / 180;

const calculateDistanceInKm = (
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
) => {
  const EARTH_RADIUS_KM = 6371;
  const dLat = degreesToRadians(lat2 - lat1);
  const dLng = degreesToRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(degreesToRadians(lat1)) *
      Math.cos(degreesToRadians(lat2)) *
      Math.sin(dLng / 2) ** 2;

  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const useNearestCity = (cities: City[] | undefined) => {
  const cityId = useSelectedCity((state) => state.cityId);
  const setCityId = useSelectedCity((state) => state.setCityId);
  const [locationError, setLocationError] = useState(false);

  useEffect(() => {
    if (!cities?.length || cityId !== null) {
      return;
    }

    let isActive = true;
    const selectFallback = () => {
      if (isActive) {
        setLocationError(true);
        setCityId(cities[0].id);
      }
    };

    if (!navigator.geolocation) {
      selectFallback();
      return () => {
        isActive = false;
      };
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (!isActive) return;
        const { latitude, longitude } = pos.coords;
        const nearestCity = cities.reduce((nearest, city) => {
          const distance = calculateDistanceInKm(
              latitude,
              longitude,
              city.latitude,
              city.longitude,
            );
          return distance < nearest.distance ? { city, distance } : nearest;
        }, {
          city: cities[0],
          distance: calculateDistanceInKm(
            latitude,
            longitude,
            cities[0].latitude,
            cities[0].longitude,
          ),
        });

        setCityId(nearestCity.city.id);
      },
      () => {
        selectFallback();
      },
      { maximumAge: 600_000, timeout: 10_000 },
    );

    return () => {
      isActive = false;
    };
  }, [cities, cityId, setCityId]);

  return { locationError };
};