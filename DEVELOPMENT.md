# Hevalti - Mobile App Developer Guide

## Project Overview

Hevalti is a location-based mobile application that helps users discover and connect with others in their vicinity. The app includes intelligent filtering, event discovery, and user interaction features.

## Key Features

### ✅ Implemented Features

1. **Location-Based Discovery**
   - Real-time location tracking using expo-location
   - Distance calculation using Haversine formula
   - Nearby user discovery within customizable radius

2. **Advanced Filtering System**
   - Age range filtering (±5 years from user's age)
   - Distance-based filtering (customizable km radius)
   - Gender preference filtering
   - Interest and skill matching (any/all modes)
   - Predefined and custom interests/skills support

3. **User Profiles**
   - Comprehensive profile data (avatar, username, gender, age, bio)
   - Predefined interests and skills
   - Custom interests and skills
   - Online status indicator
   - Distance display

4. **Interactive Map View**
   - Google Maps integration
   - User location markers with filtering
   - Bearing calculation (direction to other users)
   - Cluster-ready infrastructure

5. **Event Management**
   - Event creation and discovery
   - Category-based filtering (outdoor, social, wellness, food, etc.)
   - Attendance tracking
   - Event capacity management

6. **User Interactions**
   - Connect/interaction requests
   - Block functionality
   - User profile detailed view

## Project Structure

```
/src
├── types/              # TypeScript type definitions
│   └── index.ts        # All app types and interfaces
├── services/           # Business logic services
│   ├── LocationService.ts      # Location utilities and geolocation
│   └── FilterService.ts        # User filtering logic
├── context/            # React Context for state management
│   └── UserContext.tsx         # User profile and app state
├── screens/            # Full-screen components
│   ├── HomeScreen.tsx          # Main discovery screen
│   ├── MapScreen.tsx           # Interactive map view
│   ├── EventsScreen.tsx        # Events listing
│   └── ProfileDetailScreen.tsx # Detailed user profile
├── components/         # Reusable UI components
│   ├── ProfileCard.tsx         # User profile card
│   ├── EventCard.tsx           # Event card
│   └── FilterModal.tsx         # Filter configuration modal
└── utils/              # Utilities and helpers
    └── seedData.ts     # Mock data for development
```

## Type System

### Core Types

**UserProfile**
- `id`: Unique identifier
- `username`: Display name
- `age`: User age
- `gender`: Gender preference
- `avatar`: Profile photo URL
- `location`: Current coordinates
- `skills`: Array of skills (predefined + custom)
- `interests`: Array of interests (predefined + custom)

**InteractionFilter**
- `ageFilter`: Min/max age range
- `distanceFilter`: Max distance in km
- `genderFilter`: Preferred genders
- `interestFilter`: Optional interest matching
- `skillFilter`: Optional skill matching

**Event**
- `id`: Event identifier
- `title`: Event name
- `description`: Event details
- `location`: Event coordinates
- `startDateTime`: Event start time
- `endDateTime`: Event end time
- `category`: Event type
- `attendeesIds`: Array of attendee IDs
- `maxAttendees`: Capacity limit (optional)

## Services

### LocationService

**Key Methods:**
- `getCurrentLocation()`: Get user's current coordinates
- `watchLocation()`: Watch for location changes
- `calculateDistance()`: Haversine distance calculation
- `calculateBearing()`: Direction between two points
- `reverseGeocode()`: Coordinates to address
- `filterNearbyUsers()`: Filter users by distance

### FilterService

**Key Methods:**
- `createDefaultAgeFilter()`: Create ±5 year range filter
- `passesAgeFilter()`: Check age compatibility
- `passesGenderFilter()`: Check gender preference
- `passesDistanceFilter()`: Check distance requirement
- `passesAllFilters()`: Apply all criteria
- `filterUsers()`: Get matching users
- `getFilterStats()`: Statistics on filter matches

## State Management

**UserContext** provides:
- `currentUser`: Currently logged-in user profile
- `isLoading`: Loading state
- `error`: Error messages
- `getCurrentFilter()`: Get active interaction filter
- `updateUserProfile()`: Update profile information
- `updateUserLocation()`: Update location
- `updateInteractionFilter()`: Change filter criteria

## Setup & Installation

### Prerequisites
- Node.js 20+
- npm or yarn
- React Native CLI
- Expo CLI (for location services)

### Installation Steps

```bash
# 1. Install dependencies
npm install

# 2. Add navigation dependencies
npm install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs
npm install react-native-gesture-handler react-native-reanimated react-native-screens

# 3. For iOS development
cd ios && pod install && cd ..

# 4. Run on Android
npm run android

# 5. Run on iOS
npm run ios
```

## Development Guidelines

### Adding New Screens

1. Create screen component in `/src/screens/`
2. Import in `App.js`
3. Add to appropriate navigator (Stack or Tab)
4. Implement navigation props if needed

### Adding New Filters

1. Extend `InteractionFilter` type in `/src/types/index.ts`
2. Add filter logic to `FilterService`
3. Update `FilterModal` UI component
4. Apply filter in screen logic

### Creating New Services

1. Create service file in `/src/services/`
2. Define public methods
3. Add TypeScript types for inputs/outputs
4. Export as class with static methods or default export

### Working with Location

```typescript
// Get current location
const location = await LocationService.getCurrentLocation();

// Watch for location changes
const subscription = await LocationService.watchLocation(
  (location) => console.log('Location updated:', location),
  (error) => console.error('Location error:', error)
);

// Unsubscribe when done
subscription?.remove();
```

### Filtering Users

```typescript
const filter = FilterService.createDefaultAgeFilter(userAge);
const nearbyUsers = LocationService.getNearbyUsersWithBearing(
  currentLocation,
  allUsers,
  100 // max 100km
);
const filtered = FilterService.filterUsers(
  currentUser,
  nearbyUsers,
  filter
);
```

## Data Flow

```
App.js (Main Navigator)
├── UserProvider (Global State)
│   ├── currentUser
│   ├── currentFilter
│   └── Location tracking
├── HomeScreen
│   ├── LocationService.getCurrentLocation()
│   ├── FilterService.filterUsers()
│   └── ProfileCard components
├── MapScreen
│   ├── LocationService.watchLocation()
│   ├── MapView with markers
│   └── User selection
└── EventsScreen
    ├── seedEvents (mock data)
    └── EventCard components
```

## Testing

### Manual Testing Checklist

- [ ] Location permissions requested on first launch
- [ ] Age filter works correctly (±5 years)
- [ ] Distance filter updates user list
- [ ] Gender filter applied correctly
- [ ] Map shows nearby users with correct distance
- [ ] Events can be filtered by category
- [ ] User profile card shows all information
- [ ] Profile details screen renders correctly
- [ ] Interest/skill tags display properly

### Sample Test Data

Mock users are provided in `/src/utils/seedData.ts`:
- SarahJones (26F): Photography, Hiking
- MikeSmith (31M): Gaming, Technology
- EmilyDavis (24F): Yoga, Wellness
- JohnDoe (32M): Travel, Food
- AlexWilson (27NB): Art, Music
- JessicaLee (29F): Reading, Nature

## Performance Optimization

### Current Optimizations
- Location updates throttled (10s min, 100m min distance)
- FlatList with keyExtractor for efficient rendering
- Memoized components where applicable

### Future Optimizations
- Implement pagination for large user lists
- Add location clustering for map performance
- Cache filtered results
- Use background location tracking

## API Integration Ready

The app is structured for easy backend integration:

```typescript
// Location updates to server
await api.updateUserLocation(currentUser.id, location);

// Filter changes to server
await api.updateInteractionFilter(currentUser.id, filter);

// User interactions
await api.sendConnectionRequest(currentUser.id, targetUser.id);

// Event joining
await api.joinEvent(currentUser.id, eventId);
```

## Common Issues & Solutions

### Issue: Location permission denied
**Solution**: Check `ios/Hevalti/Info.plist` has location privacy descriptions

### Issue: Map not showing
**Solution**: Ensure Google Maps API key is configured in Android manifest

### Issue: TypeScript errors
**Solution**: Ensure all imports match the actual file structure

### Issue: Navigation not working
**Solution**: Verify `NavigationContainer` is the root of the app tree

## Environment Variables

Create `.env` file for sensitive configuration:

```env
GOOGLE_MAPS_API_KEY=your_key_here
API_BASE_URL=https://api.example.com
```

## Next Steps

### Short Term (v0.1)
- [ ] Implement backend API integration
- [ ] Add user authentication (login/signup)
- [ ] Implement real messaging system
- [ ] Database integration

### Medium Term (v0.2)
- [ ] Advanced location tracking
- [ ] User reviews/ratings
- [ ] Notifications system
- [ ] Social features (followers, activity feed)

### Long Term (v0.3)
- [ ] Payment integration (if needed)
- [ ] AI-based recommendations
- [ ] Offline mode
- [ ] Advanced analytics

## Dependencies

**Core Dependencies:**
- react 19.1.1
- react-native 0.82.1
- @react-navigation/native 6.5.0+
- expo-location 19.0.8+
- react-native-maps 1.27.1+

**Development:**
- TypeScript 5.8.3+
- Jest 29.6.3+
- ESLint 8.19.0+

## Resources

- [React Navigation Docs](https://reactnavigation.org/)
- [Expo Location API](https://docs.expo.dev/versions/latest/sdk/location/)
- [React Native Maps](https://github.com/react-native-maps/react-native-maps)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## License

MIT

## Support

For issues, feature requests, or contributions, please create an issue in the repository.

---

**Last Updated:** April 2026
**Version:** 0.0.1
