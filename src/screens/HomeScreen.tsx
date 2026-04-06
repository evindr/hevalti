/**
 * HomeScreen Component
 * Main screen showing nearby users with filtering and map options
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
  Alert,
  SafeAreaView,
} from 'react-native';
import { UserProfile, NearbyUser, InteractionFilter } from '../types';
import { ProfileCard } from '../components/ProfileCard';
import { FilterModal } from '../components/FilterModal';
import LocationService from '../services/LocationService';
import FilterService from '../services/FilterService';
import { useUser } from '../context/UserContext';
import { seedUsers } from '../utils/seedData';

interface HomeScreenProps {
  onViewMap?: () => void;
  onViewProfile?: (user: UserProfile) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onViewMap,
  onViewProfile,
}) => {
  const [nearbyUsers, setNearbyUsers] = useState<NearbyUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { currentUser, getCurrentFilter, updateInteractionFilter } = useUser();

  const { width } = Dimensions.get('window');

  const loadNearbyUsers = React.useCallback(async () => {
    try {
      setIsLoading(true);

      if (!currentUser) {
        setIsLoading(false);
        return;
      }

      // Get nearby users
      const nearby = LocationService.getNearbyUsersWithBearing(
        currentUser.location,
        seedUsers,
        100 // 100km default radius
      );

      // Apply current filter
      const filter = getCurrentFilter();
      const filtered = FilterService.filterUsers(
        currentUser,
        nearby,
        filter,
        true // Exclude current user
      );

      setNearbyUsers(filtered);
      setIsLoading(false);
    } catch (error) {
      console.error('Error loading nearby users:', error);
      Alert.alert('Error', 'Failed to load users');
      setIsLoading(false);
    }
  }, [currentUser, getCurrentFilter]);

  // Load nearby users on mount and when filter changes
  useEffect(() => {
    loadNearbyUsers();
  }, [loadNearbyUsers]);

  const handleInteract = (userId: string) => {
    const user = nearbyUsers.find((u) => u.user.id === userId)?.user;
    if (user) {
      Alert.alert('Interaction Sent', `You've sent a connection request to ${user.username}`);
      // In a real app, save this to backend
    }
  };

  const handleBlock = (userId: string) => {
    const user = nearbyUsers.find((u) => u.user.id === userId)?.user;
    if (user) {
      setNearbyUsers(nearbyUsers.filter((u) => u.user.id !== userId));
      Alert.alert('Blocked', `${user.username} has been blocked`);
      // In a real app, save this to backend
    }
  };

  const handleFilterApply = async (filter: any) => {
    try {
      await updateInteractionFilter(filter);
      setFilterModalVisible(false);
      // Reload users with new filter
      await loadNearbyUsers();
    } catch (error) {
      Alert.alert('Error', 'Failed to apply filter');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadNearbyUsers();
    setRefreshing(false);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Finding nearby users...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const filter = getCurrentFilter();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hey, {currentUser?.username}!</Text>
          <Text style={styles.subtext}>
            {nearbyUsers.length} users found near you
          </Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity
            style={styles.mapButton}
            onPress={onViewMap}
          >
            <Text style={styles.buttonIcon}>🗺️</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.filterButton}
            onPress={() => setFilterModalVisible(true)}
          >
            <Text style={styles.buttonIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Active Filter Info */}
      <View style={styles.filterInfo}>
        <Text style={styles.filterLabel}>Active Filter: {filter.name}</Text>
        <Text style={styles.filterDetails}>
          Age: {filter.ageFilter.minAge}-{filter.ageFilter.maxAge} • Distance: {filter.distanceFilter.maxDistanceKm}km
        </Text>
      </View>

      {/* User List */}
      {nearbyUsers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>👤</Text>
          <Text style={styles.emptyTitle}>No Users Found</Text>
          <Text style={styles.emptyText}>
            Try adjusting your filters or expanding your search distance
          </Text>
          <TouchableOpacity
            style={styles.adjustFilterButton}
            onPress={() => setFilterModalVisible(true)}
          >
            <Text style={styles.adjustFilterButtonText}>Adjust Filters</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={nearbyUsers}
          keyExtractor={(item) => item.user.id}
          renderItem={({ item }) => (
            <ProfileCard
              user={item.user}
              distanceKm={item.distanceKm}
              onInteract={handleInteract}
              onViewProfile={() => onViewProfile?.(item.user)}
              onBlock={handleBlock}
            />
          )}
          contentContainerStyle={styles.listContent}
          onRefresh={handleRefresh}
          refreshing={refreshing}
          scrollEnabled={true}
        />
      )}

      {/* Filter Modal */}
      <FilterModal
        visible={filterModalVisible}
        initialFilter={filter}
        userAge={currentUser?.age || 25}
        onClose={() => setFilterModalVisible(false)}
        onApply={handleFilterApply}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  subtext: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  mapButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonIcon: {
    fontSize: 18,
  },
  filterInfo: {
    backgroundColor: '#E3F2FD',
    marginHorizontal: 12,
    marginVertical: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  filterLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1976D2',
  },
  filterDetails: {
    fontSize: 11,
    color: '#0D47A1',
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    marginBottom: 20,
  },
  adjustFilterButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  adjustFilterButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
});

export default HomeScreen;
