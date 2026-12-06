/**
 * Geographic helpers shared by every coordinate entry point.
 *
 * The golden rule here is: never round, swap or replace a valid user value.
 * Parsing uses `Number(...)` (IEEE-754 doubles, matching the `double precision`
 * columns in Supabase) and formatting keeps every decimal the user or the GPS
 * provided.
 */

export type Coordinates = { lat: number; lng: number };

/** Fallback centre of Skikda Wilaya — only used when no valid pin exists. */
export const SKIKDA_CENTER: [number, number] = [36.876, 6.906];

/**
 * Rough bounding box of Skikda Wilaya (all 38 communes live inside it).
 * Used only to flag likely mistakes, never to clamp or overwrite coordinates.
 */
export const SKIKDA_BOUNDS = {
  minLat: 36.4,
  maxLat: 37.2,
  minLng: 6.2,
  maxLng: 7.5,
} as const;

export const isValidLatitude = (value: number): boolean =>
  Number.isFinite(value) && value >= -90 && value <= 90;

export const isValidLongitude = (value: number): boolean =>
  Number.isFinite(value) && value >= -180 && value <= 180;

export const isValidCoordinatePair = (lat: number, lng: number): boolean =>
  isValidLatitude(lat) && isValidLongitude(lng);

/** Parse a coordinate string without rounding or coercing to a default. */
export const parseCoordinate = (value: string): number => Number(value.trim());

/** Keep every decimal the user (or GPS) provided. */
export const formatCoordinate = (value: number): string =>
  Number.isFinite(value) ? String(value) : "";

/** Resolve a pair from two form strings, or `null` when either is invalid. */
export const parseCoordinatePair = (
  latInput: string,
  lngInput: string,
): Coordinates | null => {
  if (latInput.trim() === "" || lngInput.trim() === "") return null;
  const lat = parseCoordinate(latInput);
  const lng = parseCoordinate(lngInput);
  return isValidCoordinatePair(lat, lng) ? { lat, lng } : null;
};

export type CoordinateWarning = "swapped" | "outside-skikda";

/**
 * Detect common coordinate mistakes without mutating the user's values.
 * `swapped` means latitude sits in Skikda's longitude range and vice-versa.
 */
export const coordinateWarning = (
  lat: number,
  lng: number,
): CoordinateWarning | null => {
  if (!isValidCoordinatePair(lat, lng)) return null;

  const looksSwapped =
    lng >= SKIKDA_BOUNDS.minLat &&
    lng <= SKIKDA_BOUNDS.maxLat &&
    lat >= SKIKDA_BOUNDS.minLng &&
    lat <= SKIKDA_BOUNDS.maxLng;
  if (looksSwapped) return "swapped";

  const insideSkikda =
    lat >= SKIKDA_BOUNDS.minLat &&
    lat <= SKIKDA_BOUNDS.maxLat &&
    lng >= SKIKDA_BOUNDS.minLng &&
    lng <= SKIKDA_BOUNDS.maxLng;
  return insideSkikda ? null : "outside-skikda";
};

/** Browser GPS lookup used by the "Use current GPS" buttons. */
export const getCurrentCoordinates = (): Promise<Coordinates> =>
  new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      reject(new Error("Geolocation is not available on this device."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        }),
      (error) => reject(error),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });
