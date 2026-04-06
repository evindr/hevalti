/**
 * User Profile Context
 * Manages current user profile and related operations
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  UserProfile,
  Location as LocationType,
  InteractionFilter,
  Gender,
  PREDEFINED_INTERESTS,
  PREDEFINED_SKILLS,
} from '../types';
import LocationService from '../services/LocationService';
import FilterService from '../services/FilterService';

interface UserContextType {
  currentUser: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  setCurrentUser: (user: UserProfile) => void;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  updateUserLocation: (location: LocationType) => Promise<void>;
  getCurrentFilter: () => InteractionFilter;
  updateInteractionFilter: (filter: InteractionFilter) => Promise<void>;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

/**
 * Mock user for development
 */
const createMockUser = (id: string = '1'): UserProfile => {
  return {
    id,
    username: 'CurrentUser',
    email: 'user@example.com',
    age: 28,
    gender: 'male' as Gender,
    avatar:
      'https://api.dicebear.com/7.x/avataaars/svg?seed=' +
      Math.random().toString(),
    bio: 'Adventure seeker and tech enthusiast',
    location: {
      latitude: 40.7128,
      longitude: -74.006,
    },
    skills: ['Photography', 'Hiking'],
    interests: ['Adventure', 'Technology', 'Nature'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isOnline: true,
  };
};

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUserState] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentFilter, setCurrentFilter] = useState<InteractionFilter>(
    FilterService.createDefaultAgeFilter(28)
  );

  // Initialize user on mount
  useEffect(() => {
    const initializeUser = async () => {
      try {
        setIsLoading(true);
        // In a real app, fetch user from backend after authentication
        // For now, use mock user
        const mockUser = createMockUser();

        // Get user's current location
        const location = await LocationService.getCurrentLocation();
        if (location) {
          mockUser.location = location;
        }

        setCurrentUserState(mockUser);

        // Set default filter
        const defaultFilter = FilterService.createDefaultAgeFilter(mockUser.age);
        setCurrentFilter(defaultFilter);

        setIsLoading(false);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to initialize user');
        setIsLoading(false);
      }
    };

    initializeUser();
  }, []);

  const setCurrentUser = useCallback((user: UserProfile) => {
    setCurrentUserState(user);
  }, []);

  const updateUserProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!currentUser) {
        throw new Error('No current user');
      }

      try {
        setIsLoading(true);
        const updatedUser = {
          ...currentUser,
          ...updates,
          updatedAt: new Date(),
        };

        // In a real app, send to backend
        // await api.updateUserProfile(updatedUser);

        setCurrentUserState(updatedUser);
        setIsLoading(false);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to update profile'
        );
        setIsLoading(false);
        throw err;
      }
    },
    [currentUser]
  );

  const updateUserLocation = useCallback(
    async (location: LocationType) => {
      if (!currentUser) {
        throw new Error('No current user');
      }

      try {
        const updatedUser = {
          ...currentUser,
          location,
          updatedAt: new Date(),
        };

        // In a real app, send to backend
        // await api.updateUserLocation(updatedUser.id, location);

        setCurrentUserState(updatedUser);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to update location'
        );
        throw err;
      }
    },
    [currentUser]
  );

  const getCurrentFilter = useCallback((): InteractionFilter => {
    if (!currentFilter) {
      throw new Error('No filter set');
    }
    return currentFilter;
  }, [currentFilter]);

  const updateInteractionFilter = useCallback(
    async (filter: InteractionFilter) => {
      try {
        setIsLoading(true);

        // In a real app, send to backend
        // await api.updateInteractionFilter(currentUser.id, filter);

        setCurrentFilter(filter);
        setIsLoading(false);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Failed to update filter'
        );
        setIsLoading(false);
        throw err;
      }
    },
    []
  );

  const logout = useCallback(() => {
    setCurrentUserState(null);
    setCurrentFilter(FilterService.createDefaultAgeFilter(28));
    // In a real app, clear auth tokens
    // await api.logout();
  }, []);

  return (
    <UserContext.Provider
      value={{
        currentUser,
        isLoading,
        error,
        setCurrentUser,
        updateUserProfile,
        updateUserLocation,
        getCurrentFilter,
        updateInteractionFilter,
        logout,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};

export default UserContext;
