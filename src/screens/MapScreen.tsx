/**
 * MapScreen Component
 * Displays a map of nearby users based on location
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { UserProfile, NearbyUser, Coordinates } from '../types';
import LocationService, { formatDistance } from '../services/LocationService';
import FilterService from '../services/FilterService';
import { useUser } from '../context/UserContext';

interface MapScreenProps {
  users: UserProfile[];
  onUserSelected?: (user: UserProfile, distance: number) => void;
}

export const MapScreen: React.FC<MapScreenProps> = ({ users, onUserSelected }) => {
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [nearbyUsers, setNearbyUsers] = useState<NearbyUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const { currentUser, getCurrentFilter } = useUser();

  const { width, height } = Dimensions.get('window');

  // Initialize map and load nearby users
  useEffect(() => {
    const initializeMap = async () => {
      try {
        setIsLoading(true);

        // Get current location
        const location = await LocationService.getCurrentLocation();
        if (!location) {
          Alert.alert('Error', 'Could not get your location');
          setIsLoading(false);
          return;
        }

        setUserLocation(location);

        // Get nearby users based on filter
        const filter = getCurrentFilter();
        const nearby = LocationService.getNearbyUsersWithBearing(
          location,
          users,
          filter.distanceFilter.maxDistanceKm
        );

        // Apply interaction filters
        const filtered = FilterService.filterUsers(
          currentUser!,
          nearby,
          filter,
          true // Exclude current user
        );

        setNearbyUsers(filtered);
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing map:', error);
        Alert.alert('Error', 'Failed to load map data');
        setIsLoading(false);
      }
    };

    if (currentUser && users.length > 0) {
      initializeMap();
    }
  }, [users, currentUser, getCurrentFilter]);

  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading map...</Text>
      </View>
    );
  }

  if (!userLocation) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Location not available</Text>
      </View>
    );
  }

  const initialRegion = {
    latitude: userLocation.latitude,
    longitude: userLocation.longitude,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  const selectedUser = selectedUserId
    ? nearbyUsers.find((u) => u.user.id === selectedUserId)
    : null;

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={true}
        showsCompass={true}
      >
        {/* Current user marker */}
        <Marker
          coordinate={{
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
          }}
          title="Your Location"
          description="This is where you are"
          pinColor="#2196F3"
        />

        {/* Nearby users markers */}
        {nearbyUsers.map((nearby) => (
          <Marker
            key={nearby.user.id}
            coordinate={{
              latitude: nearby.user.location.latitude,
              longitude: nearby.user.location.longitude,
            }}
            title={nearby.user.username}
            description={`${nearby.user.age} years, ${formatDistance(nearby.distanceKm)} away`}
            pinColor={selectedUserId === nearby.user.id ? '#f44336' : '#4CAF50'}
            onPress={() => setSelectedUserId(nearby.user.id)}
          />
        ))}
      </MapView>

      {/* User info card - shows when a user is selected */}
      {selectedUser && (
        <View style={styles.infoCard}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setSelectedUserId(null)}
          >
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>

          <Text style={styles.cardUsername}>{selectedUser.user.username}</Text>
          <Text style={styles.cardAge}>
            {selectedUser.user.age}, {formatDistance(selectedUser.distanceKm)} away
          </Text>

          <Text style={styles.cardBio}>{selectedUser.user.bio}</Text>

          <TouchableOpacity
            style={[styles.button, styles.viewButton]}
            onPress={() => onUserSelected?.(selectedUser.user, selectedUser.distanceKm)}
          >
            <Text style={styles.viewButtonText}>View Profile</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Stats card */}
      <View style={styles.statsCard}>
        <Text style={styles.statsText}>
          {nearbyUsers.length} users nearby within filter range
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#f44336',
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  infoCard: {
    position: 'absolute',
    bottom: 80,
    left: 12,
    right: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    right: 12,
    top: 12,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 28,
    color: '#999',
    fontWeight: 'bold',
  },
  cardUsername: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
    paddingRight: 32,
  },
  cardAge: {
    fontSize: 13,
    color: '#666',
    marginBottom: 8,
  },
  cardBio: {
    fontSize: 12,
    color: '#999',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  viewButton: {
    backgroundColor: '#2196F3',
  },
  viewButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  statsCard: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  statsText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '500',
  },
});

export default MapScreen;
