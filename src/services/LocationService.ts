/**
 * Location Service
 * Handles location tracking, permissions, and geolocation calculations
 */

import * as Location from 'expo-location';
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
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  }

  /**
   * Check if location permissions are already granted
   */
  static async checkPermissions(): Promise<boolean> {
    try {
      const { status } = await Location.getForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error checking location permissions:', error);
      return false;
    }
  }

  /**
   * Get current user location
   */
  static async getCurrentLocation(): Promise<LocationType | null> {
    try {
      const hasPermission = await this.checkPermissions();
      if (!hasPermission) {
        const granted = await this.requestPermissions();
        if (!granted) {
          console.warn('Location permission denied');
          return null;
        }
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        altitude: location.coords.altitude ?? undefined,
        accuracy: location.coords.accuracy ?? undefined,
        heading: location.coords.heading ?? undefined,
        speed: location.coords.speed ?? undefined,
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
  ): Promise<Location.LocationSubscription | null> {
    try {
      const hasPermission = await this.checkPermissions();
      if (!hasPermission) {
        const granted = await this.requestPermissions();
        if (!granted) {
          errorCallback?.(new Error('Location permission denied'));
          return null;
        }
      }

      const subscription = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 10000, // Update every 10 seconds
          distanceInterval: 100, // Update when moved 100 meters
        },
        (location) => {
          callback({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
            altitude: location.coords.altitude ?? undefined,
            accuracy: location.coords.accuracy ?? undefined,
            heading: location.coords.heading ?? undefined,
            speed: location.coords.speed ?? undefined,
          });
        }
      );

      return subscription;
    } catch (error) {
      errorCallback?.(error as Error);
      return null;
    }
  }

  /**
   * Get reverse geocoding (coordinates to address)
   */
  static async reverseGeocode(coordinates: Coordinates): Promise<string | null> {
    try {
      const address = await Location.reverseGeocodeAsync({
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
      });

      if (address.length > 0) {
        const loc = address[0];
        return `${loc.name || ''} ${loc.street || ''}, ${loc.city || ''}, ${loc.region || ''}`.trim();
      }
      return null;
    } catch (error) {
      console.error('Error reverse geocoding:', error);
      return null;
    }
  }

  /**
   * Geocode address to coordinates
   */
  static async geocodeAddress(address: string): Promise<Coordinates | null> {
    try {
      const result = await Location.geocodeAsync(address);
      if (result.length > 0) {
        const loc = result[0];
        return {
          latitude: loc.latitude,
          longitude: loc.longitude,
        };
      }
      return null;
    } catch (error) {
      console.error('Error geocoding address:', error);
      return null;
    }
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
