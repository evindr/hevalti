/**
 * Core type definitions for Hevalti application
 */

// Location and Geographic Types
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Location extends Coordinates {
  altitude?: number;
  accuracy?: number;
  heading?: number;
  speed?: number;
}

// Predefined Skills and Interests
export const PREDEFINED_SKILLS = [
  'Photography',
  'Hiking',
  'Coding',
  'Music',
  'Cooking',
  'Painting',
  'Dancing',
  'Writing',
  'Gaming',
  'Sports',
  'Yoga',
  'Meditation',
  'Reading',
  'Travel',
  'Gardening',
] as const;

export const PREDEFINED_INTERESTS = [
  'Adventure',
  'History',
  'Technology',
  'Nature',
  'Art',
  'Culture',
  'Food',
  'Fitness',
  'Movies',
  'Social',
  'Wellness',
  'Business',
  'Education',
  'Science',
  'Sports',
] as const;

export type PredefinedSkill = (typeof PREDEFINED_SKILLS)[number];
export type PredefinedInterest = (typeof PREDEFINED_INTERESTS)[number];

// User Types
export type Gender = 'male' | 'female' | 'non-binary' | 'prefer-not-to-say';

export interface UserProfile {
  id: string;
  username: string;
  email: string;
  phone?: string;
  age: number;
  gender: Gender;
  avatar?: string; // URL to profile photo
  bio?: string;
  location: Location;
  skills: (PredefinedSkill | string)[]; // Mix of predefined and custom
  interests: (PredefinedInterest | string)[]; // Mix of predefined and custom
  createdAt: Date;
  updatedAt: Date;
  isOnline?: boolean;
}

// Filter Types
export interface AgeFilter {
  minAge: number;
  maxAge: number;
}

export interface DistanceFilter {
  maxDistanceKm: number;
}

export interface GenderFilter {
  genders: Gender[];
}

export interface InterestFilter {
  selectedInterests: (PredefinedInterest | string)[];
  matchType: 'any' | 'all'; // Match any or all interests
}

export interface SkillFilter {
  selectedSkills: (PredefinedSkill | string)[];
  matchType: 'any' | 'all'; // Match any or all skills
}

// Complete Filter Definition
export interface InteractionFilter {
  id: string;
  name: string;
  ageFilter: AgeFilter;
  distanceFilter: DistanceFilter;
  genderFilter: GenderFilter;
  interestFilter?: InterestFilter;
  skillFilter?: SkillFilter;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Event Types
export interface Event {
  id: string;
  creatorId: string;
  creatorName: string;
  title: string;
  description: string;
  location: Location;
  locationName?: string;
  startDateTime: Date;
  endDateTime: Date;
  category: string; // 'meetup', 'workshop', 'social', etc.
  maxAttendees?: number;
  attendeesIds: string[];
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Interaction Types
export type InteractionStatus =
  | 'pending'
  | 'accepted'
  | 'blocked'
  | 'cancelled'
  | 'active';

export interface UserInteraction {
  id: string;
  initiatorId: string;
  targetUserId: string;
  status: InteractionStatus;
  initiatedAt: Date;
  respondedAt?: Date;
  messages?: Message[];
}

// Chat/Message Types
export interface Message {
  id: string;
  senderId: string;
  interactionId: string;
  content: string;
  createdAt: Date;
  isRead: boolean;
}

// Distance Calculation Result
export interface NearbyUser {
  user: UserProfile;
  distanceKm: number;
  bearing?: number; // Direction in degrees from current user
}

// Notification Types
export type NotificationType = 'interaction' | 'event' | 'message';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: Date;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  code?: number;
}

// Search/Filter Results
export interface FilteredUsers {
  users: NearbyUser[];
  hasMore: boolean;
  totalCount: number;
  appliedFilters: InteractionFilter;
}
