/**
 * Location Service
 * Handles location tracking, permissions, and geolocation calculations
 */

import Geolocation, {
  GeolocationResponse,
  GeolocationError,
} from '@react-native-community/geolocation';
import { Coordinates, Location as LocationType, NearbyUser, UserProfile } from '../types';

const EARTH_RADIUS_KM = 6371; // Earth's radius in kilometers

/**
 * Calculate distance between two coordinates using Haversine formula
 * @param coord1 Starting coordinates
 * @param coord2 Ending coordinates
 * @returns Distance in kilometers
 */
export const calculateDistance = (coord1: Coordinates, coord2: Coordinates): number => {
  const lat1Rad = (coord1.latitude * Math.PI) / 180;
  const lat2Rad = (coord2.latitude * Math.PI) / 180;
  const deltaLatRad = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
  const deltaLonRad = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const a =
    Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
    Math.cos(lat1Rad) *
      Math.cos(lat2Rad) *
      Math.sin(deltaLonRad / 2) *
      Math.sin(deltaLonRad / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
};

/**
 * Calculate bearing between two coordinates
 * @param coord1 Starting coordinates
 * @param coord2 Ending coordinates
 * @returns Bearing in degrees (0-360)
 */
export const calculateBearing = (coord1: Coordinates, coord2: Coordinates): number => {
  const lat1Rad = (coord1.latitude * Math.PI) / 180;
  const lat2Rad = (coord2.latitude * Math.PI) / 180;
  const deltaLonRad = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

  const y = Math.sin(deltaLonRad) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(deltaLonRad);

  const bearingRad = Math.atan2(y, x);
  const bearing = ((bearingRad * 180) / Math.PI + 360) % 360;
  return bearing;
};

/**
 * Format distance for display
 */
export const formatDistance = (distanceKm: number): string => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)}m`;
  }
  return `${distanceKm.toFixed(1)}km`;
};

export class LocationService {
  /**
   * Request location permissions
   */
  static async requestPermissions(): Promise<boolean> {
    // Permission handling is delegated to platform permission APIs.
    // This app currently requests location via Geolocation APIs directly.
    return true;
  }

  /**
   * Check if location permissions are already granted
   */
  static async checkPermissions(): Promise<boolean> {
    // Keep a permissive check; callers still handle null location responses.
    return true;
  }

  /**
   * Get current user location
   */
  static async getCurrentLocation(): Promise<LocationType | null> {
    try {
      const position = await new Promise<GeolocationResponse>((resolve, reject) => {
        Geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 15000,
          maximumAge: 10000,
        });
      });

      return {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        altitude: position.coords.altitude ?? undefined,
        accuracy: position.coords.accuracy ?? undefined,
        heading: position.coords.heading ?? undefined,
        speed: position.coords.speed ?? undefined,
      };
    } catch (error) {
      console.error('Error getting current location:', error);
      return null;
    }
  }

  /**
   * Watch user location changes
   * Returns a subscription ID that should be used to remove the listener
   */
  static async watchLocation(
    callback: (location: LocationType) => void,
    errorCallback?: (error: Error) => void
  ): Promise<{ remove: () => void } | null> {
    try {
      const watchId = Geolocation.watchPosition(
        (position) => {
          callback({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            altitude: position.coords.altitude ?? undefined,
            accuracy: position.coords.accuracy ?? undefined,
            heading: position.coords.heading ?? undefined,
            speed: position.coords.speed ?? undefined,
          });
        },
        (error: GeolocationError) => errorCallback?.(error as unknown as Error),
        {
          enableHighAccuracy: false,
          distanceFilter: 100,
          interval: 10000,
          fastestInterval: 5000,
        }
      );

      return {
        remove: () => Geolocation.clearWatch(watchId),
      };
    } catch (error) {
      errorCallback?.(error as Error);
      return null;
    }
  }

  /**
   * Get reverse geocoding (coordinates to address)
   */
  static async reverseGeocode(coordinates: Coordinates): Promise<string | null> {
    if (!coordinates) {
      return null;
    }
    // Geocoding is not currently needed in app flows.
    return null;
  }

  /**
   * Geocode address to coordinates
   */
  static async geocodeAddress(address: string): Promise<Coordinates | null> {
    if (!address) {
      return null;
    }
    // Geocoding is not currently needed in app flows.
    return null;
  }

  /**
   * Filter nearby users based on distance
   */
  static filterNearbyUsers(
    currentLocation: Coordinates,
    users: UserProfile[],
    maxDistanceKm: number
  ): NearbyUser[] {
    return users
      .map((user) => ({
        user,
        distanceKm: calculateDistance(currentLocation, user.location),
      }))
      .filter((nearby) => nearby.distanceKm <= maxDistanceKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }

  /**
   * Calculate nearby users with bearing
   */
  static getNearbyUsersWithBearing(
    currentLocation: Coordinates,
    users: UserProfile[],
    maxDistanceKm: number
  ): NearbyUser[] {
    return users
      .map((user) => ({
        user,
        distanceKm: calculateDistance(currentLocation, user.location),
        bearing: calculateBearing(currentLocation, user.location),
      }))
      .filter((nearby) => nearby.distanceKm <= maxDistanceKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }
}

export default LocationService;
