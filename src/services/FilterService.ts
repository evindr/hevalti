/**
 * Filter Service
 * Handles user filtering based on various criteria (age, interests, skills, distance, gender)
 */

import { UserProfile, InteractionFilter, NearbyUser, FilteredUsers, Gender } from '../types';
import { calculateDistance } from './LocationService';

export class FilterService {
  /**
   * Create default filter with age range (±5 years)
   * For a 30-year-old: min=25, max=35
   */
  static createDefaultAgeFilter(userAge: number): InteractionFilter {
    return {
      id: 'default-age-filter',
      name: 'Default Age Filter',
      ageFilter: {
        minAge: Math.max(18, userAge - 5),
        maxAge: userAge + 5,
      },
      distanceFilter: {
        maxDistanceKm: 50, // Default 50km radius
      },
      genderFilter: {
        genders: ['male', 'female', 'non-binary', 'prefer-not-to-say'] as Gender[],
      },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  /**
   * Check if user passes age filter
   */
  static passesAgeFilter(userAge: number, filter: InteractionFilter): boolean {
    return (
      userAge >= filter.ageFilter.minAge && userAge <= filter.ageFilter.maxAge
    );
  }

  /**
   * Check if user passes gender filter
   */
  static passesGenderFilter(userGender: Gender, filter: InteractionFilter): boolean {
    return filter.genderFilter.genders.includes(userGender);
  }

  /**
   * Check if user passes interest filter
   */
  static passesInterestFilter(
    userInterests: (string)[],
    filter: InteractionFilter
  ): boolean {
    if (!filter.interestFilter || filter.interestFilter.selectedInterests.length === 0) {
      return true; // No interest filter applied
    }

    const userInterestSet = new Set(userInterests.map((i) => i.toLowerCase()));
    const filterInterestSet = new Set(
      filter.interestFilter.selectedInterests.map((i) => i.toLowerCase())
    );

    if (filter.interestFilter.matchType === 'all') {
      // User must have all selected interests
      for (const interest of filterInterestSet) {
        if (!userInterestSet.has(interest)) {
          return false;
        }
      }
      return true;
    } else {
      // User must have at least one selected interest
      for (const interest of filterInterestSet) {
        if (userInterestSet.has(interest)) {
          return true;
        }
      }
      return false;
    }
  }

  /**
   * Check if user passes skill filter
   */
  static passesSkillFilter(
    userSkills: (string)[],
    filter: InteractionFilter
  ): boolean {
    if (!filter.skillFilter || filter.skillFilter.selectedSkills.length === 0) {
      return true; // No skill filter applied
    }

    const userSkillSet = new Set(userSkills.map((s) => s.toLowerCase()));
    const filterSkillSet = new Set(
      filter.skillFilter.selectedSkills.map((s) => s.toLowerCase())
    );

    if (filter.skillFilter.matchType === 'all') {
      // User must have all selected skills
      for (const skill of filterSkillSet) {
        if (!userSkillSet.has(skill)) {
          return false;
        }
      }
      return true;
    } else {
      // User must have at least one selected skill
      for (const skill of filterSkillSet) {
        if (userSkillSet.has(skill)) {
          return true;
        }
      }
      return false;
    }
  }

  /**
   * Check if user passes distance filter
   */
  static passesDistanceFilter(
    distanceKm: number,
    filter: InteractionFilter
  ): boolean {
    return distanceKm <= filter.distanceFilter.maxDistanceKm;
  }

  /**
   * Apply all filters to a user
   */
  static passesAllFilters(
    user: UserProfile,
    distanceKm: number,
    filter: InteractionFilter
  ): boolean {
    return (
      this.passesAgeFilter(user.age, filter) &&
      this.passesGenderFilter(user.gender, filter) &&
      this.passesInterestFilter(user.interests, filter) &&
      this.passesSkillFilter(user.skills, filter) &&
      this.passesDistanceFilter(distanceKm, filter)
    );
  }

  /**
   * Filter nearby users based on interaction filter
   */
  static filterUsers(
    currentUser: UserProfile,
    nearbyUsers: NearbyUser[],
    filter: InteractionFilter,
    excludeCurrentUser: boolean = true
  ): NearbyUser[] {
    return nearbyUsers.filter((nearby) => {
      // Exclude current user if specified
      if (excludeCurrentUser && nearby.user.id === currentUser.id) {
        return false;
      }

      // Apply all filters
      return this.passesAllFilters(nearby.user, nearby.distanceKm, filter);
    });
  }

  /**
   * Get filtered users with pagination
   */
  static getFilteredUsersWithPagination(
    currentUser: UserProfile,
    nearbyUsers: NearbyUser[],
    filter: InteractionFilter,
    pageSize: number = 20,
    pageNumber: number = 1
  ): FilteredUsers {
    const filtered = this.filterUsers(currentUser, nearbyUsers, filter);
    const startIndex = (pageNumber - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const paginatedUsers = filtered.slice(startIndex, endIndex);

    return {
      users: paginatedUsers,
      hasMore: endIndex < filtered.length,
      totalCount: filtered.length,
      appliedFilters: filter,
    };
  }

  /**
   * Get filter statistics
   */
  static getFilterStats(
    currentUser: UserProfile,
    allUsers: UserProfile[],
    filter: InteractionFilter
  ): {
    totalMatches: number;
    ageMatches: number;
    genderMatches: number;
    interestMatches: number;
    distanceMatches: number;
  } {
    const stats = {
      totalMatches: 0,
      ageMatches: 0,
      genderMatches: 0,
      interestMatches: 0,
      distanceMatches: 0,
    };

    for (const user of allUsers) {
      if (user.id === currentUser.id) continue;

      const distance = calculateDistance(currentUser.location, user.location);

      if (this.passesAgeFilter(user.age, filter)) stats.ageMatches++;
      if (this.passesGenderFilter(user.gender, filter)) stats.genderMatches++;
      if (this.passesInterestFilter(user.interests, filter)) stats.interestMatches++;
      if (this.passesDistanceFilter(distance, filter)) stats.distanceMatches++;
      if (this.passesAllFilters(user, distance, filter)) stats.totalMatches++;
    }

    return stats;
  }

  /**
   * Suggest age range increase if no matches found
   */
  static suggestIncreaseAgeRange(currentAgeRange: {
    min: number;
    max: number;
  }): { min: number; max: number } {
    return {
      min: Math.max(18, currentAgeRange.min - 5),
      max: currentAgeRange.max + 5,
    };
  }

  /**
   * Suggest distance increase if no matches found
   */
  static suggestIncreaseDistance(currentDistance: number): number {
    return currentDistance * 1.5; // Increase by 50%
  }
}

export default FilterService;
