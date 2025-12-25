// Geolocation utilities for location-based search

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface GeolocationResult {
  coordinates: Coordinates;
  city?: string;
  state?: string;
  country?: string;
  error?: string;
}

/**
 * Get user's current location using browser's Geolocation API
 */
export async function getCurrentLocation(): Promise<GeolocationResult> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve({
        coordinates: { lat: 0, lng: 0 },
        error: "Geolocation is not supported by your browser",
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coordinates = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        // Try to get city name from coordinates using reverse geocoding
        try {
          const locationInfo = await reverseGeocode(coordinates);
          resolve({
            coordinates,
            ...locationInfo,
          });
        } catch (error) {
          resolve({ coordinates });
        }
      },
      (error) => {
        resolve({
          coordinates: { lat: 0, lng: 0 },
          error: getGeolocationErrorMessage(error),
        });
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000, // Cache for 5 minutes
      }
    );
  });
}

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(
  coord1: Coordinates,
  coord2: Coordinates
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(coord2.lat - coord1.lat);
  const dLng = toRadians(coord2.lng - coord1.lng);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(coord1.lat)) *
      Math.cos(toRadians(coord2.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Reverse geocode coordinates to get location info
 * Uses OpenStreetMap Nominatim API (free, no API key required)
 */
async function reverseGeocode(
  coordinates: Coordinates
): Promise<{ city?: string; state?: string; country?: string }> {
  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coordinates.lat}&lon=${coordinates.lng}&zoom=10&addressdetails=1`,
      {
        headers: {
          "User-Agent": "EduFinder India Educational Directory",
        },
      }
    );

    if (!response.ok) {
      throw new Error("Reverse geocoding failed");
    }

    const data = await response.json();
    const address = data.address || {};

    return {
      city: address.city || address.town || address.village || address.suburb,
      state: address.state,
      country: address.country,
    };
  } catch (error) {
    console.error("Reverse geocoding error:", error);
    return {};
  }
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Get user-friendly error message for geolocation errors
 */
function getGeolocationErrorMessage(error: GeolocationPositionError): string {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return "Location access denied. Please enable location permissions.";
    case error.POSITION_UNAVAILABLE:
      return "Location information unavailable.";
    case error.TIMEOUT:
      return "Location request timed out.";
    default:
      return "An unknown error occurred while getting location.";
  }
}

/**
 * Sort institutions by distance from user location
 */
export function sortByDistance<T extends { location: { coordinates?: Coordinates } }>(
  items: T[],
  userLocation: Coordinates
): T[] {
  return items
    .map((item) => ({
      item,
      distance: item.location.coordinates
        ? calculateDistance(userLocation, item.location.coordinates)
        : Infinity,
    }))
    .sort((a, b) => a.distance - b.distance)
    .map(({ item }) => item);
}

/**
 * Filter institutions within radius (in km)
 */
export function filterByRadius<T extends { location: { coordinates?: Coordinates } }>(
  items: T[],
  userLocation: Coordinates,
  radiusKm: number
): T[] {
  return items.filter((item) => {
    if (!item.location.coordinates) return false;
    const distance = calculateDistance(userLocation, item.location.coordinates);
    return distance <= radiusKm;
  });
}
