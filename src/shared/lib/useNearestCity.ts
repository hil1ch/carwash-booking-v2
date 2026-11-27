import { useEffect, useState } from "react";
import type { City } from "../../entities/city";

type CityDetection = {
  cities: City[];
  nearestCity: City | null;
  status: "success" | "error";
};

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

const findNearestCity = (
  latitude: number,
  longitude: number,
  cities: City[],
) =>
  cities.reduce(
    (nearest, city) => {
      const distance = calculateDistanceInKm(
        latitude,
        longitude,
        city.latitude,
        city.longitude,
      );

      return distance < nearest.distance ? { city, distance } : nearest;
    },
    {
      city: cities[0],
      distance: calculateDistanceInKm(
        latitude,
        longitude,
        cities[0].latitude,
        cities[0].longitude,
      ),
    },
  ).city;

export const useNearestCity = (
  cities: City[] | undefined,
  enabled: boolean,
) => {
  const [detection, setDetection] = useState<CityDetection | null>(null);

  useEffect(() => {
    if (!enabled || !cities?.length) {
      return;
    }

    let isActive = true;
    const handleError = () => {
      if (isActive) {
        setDetection({ cities, nearestCity: null, status: "error" });
      }
    };

    if (!navigator.geolocation) {
      handleError();
      return () => {
        isActive = false;
      };
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!isActive) return;
        setDetection({
          cities,
          nearestCity: findNearestCity(
            coords.latitude,
            coords.longitude,
            cities,
          ),
          status: "success",
        });
      },
      handleError,
      { maximumAge: 600_000, timeout: 10_000 },
    );

    return () => {
      isActive = false;
    };
  }, [cities, enabled]);

  const currentDetection =
    detection?.cities === cities ? detection : null;

  return {
    nearestCity: currentDetection?.nearestCity ?? null,
    status: !enabled || !cities?.length
      ? "idle"
      : currentDetection?.status ?? "loading",
  };
};