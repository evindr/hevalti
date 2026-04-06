/**
 * Seed Data
 * Mock data for development and testing
 */

import { UserProfile, Event, InteractionFilter, Gender } from '../types';

export const seedUsers: UserProfile[] = [
  {
    id: '2',
    username: 'SarahJones',
    email: 'sarah@example.com',
    age: 26,
    gender: 'female' as Gender,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    bio: 'Love hiking and photography',
    location: { latitude: 40.715, longitude: -74.0 }, // Close to current user
    skills: ['Photography', 'Hiking', 'Painting'],
    interests: ['Adventure', 'Nature', 'Art'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isOnline: true,
  },
  {
    id: '3',
    username: 'MikeSmith',
    email: 'mike@example.com',
    age: 31,
    gender: 'male' as Gender,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Mike',
    bio: 'Tech enthusiast, love gaming',
    location: { latitude: 40.7, longitude: -73.9 },
    skills: ['Coding', 'Gaming', 'Music'],
    interests: ['Technology', 'Science', 'Sports'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isOnline: true,
  },
  {
    id: '4',
    username: 'EmilyDavis',
    email: 'emily@example.com',
    age: 24,
    gender: 'female' as Gender,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    bio: 'Yoga instructor, wellness advocate',
    location: { latitude: 40.72, longitude: -74.01 },
    skills: ['Yoga', 'Meditation', 'Cooking'],
    interests: ['Wellness', 'Health', 'Culture'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isOnline: false,
  },
  {
    id: '5',
    username: 'JohnDoe',
    email: 'john@example.com',
    age: 32,
    gender: 'male' as Gender,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
    bio: 'Travel lover, food enthusiast',
    location: { latitude: 40.71, longitude: -74.02 },
    skills: ['Cooking', 'Photography', 'Travel'],
    interests: ['Food', 'Travel', 'Adventure'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isOnline: true,
  },
  {
    id: '6',
    username: 'AlexWilson',
    email: 'alex@example.com',
    age: 27,
    gender: 'non-binary' as Gender,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    bio: 'Artist and musician',
    location: { latitude: 40.73, longitude: -73.98 },
    skills: ['Painting', 'Music', 'Dancing'],
    interests: ['Art', 'Music', 'Culture'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isOnline: true,
  },
  {
    id: '7',
    username: 'JessicaLee',
    email: 'jessica@example.com',
    age: 29,
    gender: 'female' as Gender,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jessica',
    bio: 'Books and nature lover',
    location: { latitude: 40.74, longitude: -74.0 },
    skills: ['Reading', 'Writing', 'Gardening'],
    interests: ['Nature', 'History', 'Education'],
    createdAt: new Date(),
    updatedAt: new Date(),
    isOnline: true,
  },
];

export const seedEvents: Event[] = [
  {
    id: 'evt1',
    creatorId: '2',
    creatorName: 'SarahJones',
    title: 'Sunset Hike in Central Park',
    description: 'Join us for a beautiful sunset hike with amazing photography opportunities',
    location: { latitude: 40.7829, longitude: -73.9654 },
    locationName: 'Central Park, NYC',
    startDateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    endDateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
    category: 'outdoor',
    maxAttendees: 15,
    attendeesIds: ['2', '6'],
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'evt2',
    creatorId: '3',
    creatorName: 'MikeSmith',
    title: 'Gaming Meetup',
    description: 'Gaming enthusiasts gathering to play and chat',
    location: { latitude: 40.7128, longitude: -73.9 },
    locationName: 'Times Square, NYC',
    startDateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    endDateTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000),
    category: 'social',
    maxAttendees: 20,
    attendeesIds: ['3'],
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'evt3',
    creatorId: '4',
    creatorName: 'EmilyDavis',
    title: 'Morning Yoga Session',
    description: 'Peaceful yoga in the park. All levels welcome!',
    location: { latitude: 40.7505, longitude: -73.9972 },
    locationName: 'Madison Square Park',
    startDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    endDateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
    category: 'wellness',
    maxAttendees: 30,
    attendeesIds: ['4'],
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'evt4',
    creatorId: '5',
    creatorName: 'JohnDoe',
    title: 'Food Festival Gathering',
    description: 'Explore delicious international cuisines and meet fellow food lovers',
    location: { latitude: 40.7614, longitude: -73.9776 },
    locationName: 'Brooklyn Bridge Park',
    startDateTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    endDateTime: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000),
    category: 'food',
    maxAttendees: 50,
    attendeesIds: ['5'],
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

/**
 * Get random users from seed data
 */
export const getRandomUsers = (count: number = 5): UserProfile[] => {
  const shuffled = [...seedUsers].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

/**
 * Get random events from seed data
 */
export const getRandomEvents = (count: number = 3): Event[] => {
  const shuffled = [...seedEvents].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};
