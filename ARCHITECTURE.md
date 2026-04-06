# Hevalti Architecture & Implementation Details

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     User Interface Layer                 │
├──────────────────┬──────────────────┬──────────────────┤
│  HomeScreen      │  MapScreen       │  EventsScreen    │
│  (Discovery)     │  (Geo Visual)    │  (Events)        │
└────────┬─────────┴────────┬─────────┴────────┬─────────┘
         │                  │                  │
┌────────▼──────────────────▼──────────────────▼─────────┐
│          Component Layer (Reusable UI)                  │
├───────────────────┬─────────────────┬──────────────────┤
│ ProfileCard       │ EventCard       │ FilterModal      │
│ ProfileDetail     │ Map Markers     │ Tag Components   │
└────────┬──────────┴────────┬────────┴────────┬─────────┘
         │                   │                 │
┌────────▼─────────────────────────────────────▼─────────┐
│         Context Layer (State Management)               │
├──────────────────────────────────────────────────────┤
│ UserContext: currentUser, location, filter, auth    │
└────────┬──────────────────────────────────────────────┘
         │
┌────────▼──────────────────────────────────────────────┐
│           Service Layer (Business Logic)               │
├──────────────────────────────────────────────────────┤
│ • LocationService  → Geo calculations & tracking    │
│ • FilterService    → User filtering & matching      │
│ • (Future) APIService → Backend communication      │
└────────┬──────────────────────────────────────────────┘
         │
┌────────▼──────────────────────────────────────────────┐
│            Data Layer (Storage & Types)                │
├──────────────────────────────────────────────────────┤
│ • seedData.ts     → Mock data for development       │
│ • Types/index.ts  → TypeScript definitions          │
│ • (Future) SQLite → Local persistence               │
│ • (Future) Backend API → Server communication       │
└──────────────────────────────────────────────────────┘
```

## Component Hierarchy

```
App
├── UserProvider (Context)
├── NavigationContainer
│   └── MainApp (Tab Navigator)
│       ├── HomeTab (Stack Navigator)
│       │   ├── HomeScreen
│       │   │   └── ProfileCard (x multiple)
│       │   ├── MapScreen
│       │   │   └── MapView + Markers
│       │   └── ProfileDetailScreen
│       ├── EventsTab (Stack Navigator)
│       │   └── EventsScreen
│       │       └── EventCard (x multiple)
│       └── ProfileTab
│           └── Profile Management (Coming Soon)
```

## Data Flow Patterns

### User Discovery Flow

```
1. App initializes
   └─> UserContext.initializer
       └─> LocationService.getCurrentLocation()
       └─> FilterService.createDefaultAgeFilter()
       └─> Set currentUser & filter in context

2. HomeScreen mounts
   └─> useUser() hook gets currentUser & getCurrentFilter()
   └─> LocationService.getNearbyUsersWithBearing()
   └─> FilterService.filterUsers()
   └─> Display filtered results in FlatList

3. User swipes on profile
   └─> ProfileCard.onInteract() called
   └─> Trigger interaction API call
   └─> Show confirmation alert

4. User opens filter modal
   └─> FilterModal receives initialFilter
   └─> updateInteractionFilter() called on apply
   └─> Reload nearby users with new filter
```

### Location Tracking Flow

```
1. MapScreen mounts
   └─> useEffect triggers
   └─> LocationService.getCurrentLocation()
   └─> Set initial region for MapView
   └─> Watch location for changes:
       └─> LocationService.watchLocation()
       └─> Update marker positions in real-time

2. Location coordinate:
   └─> Convert to geographic data
   └─> Calculate distance & bearing to other users
   └─> Update NearbyUser objects
   └─> Re-render markers
```

### Event Discovery Flow

```
1. EventsScreen mounts
   └─> Load events (seedData or API)
   └─> Set initial category filter (All)

2. User selects category
   └─> Filter events by category
   └─> Re-render event list

3. User joins event
   └─> Add currentUser.id to event.attendeesIds
   └─> Update local state
   └─> (Future) Sync to backend
```

## Filtering Algorithm

### Age Compatibility Check

```typescript
// For a 30-year-old user with default filter:
minAge = Math.max(18, 30 - 5) = 25
maxAge = 30 + 5 = 35
// Can only interact with users aged 25-35
```

### Distance Filtering

Uses Haversine formula for great-circle distance:

```
a = sin²(Δlat/2) + cos(lat1) × cos(lat2) × sin²(Δlon/2)
c = 2 × atan2(√a, √(1−a))
distance = R × c (R = Earth radius ≈ 6371 km)
```

### Interest Matching

Two modes:
- **Any Mode**: User must have at least 1 selected interest
- **All Mode**: User must have all selected interests (for precision matching)

### Combined Filter Logic

```
User passes filter IF:
  ✓ age within [minAge, maxAge]
  AND ✓ gender in selectedGenders
  AND ✓ distance ≤ maxDistanceKm
  AND ✓ interests match (if filter applied)
  AND ✓ skills match (if filter applied)
```

## Type System Deep Dive

### Coordinate System

```typescript
interface Coordinates {
  latitude: number;    // -90 to 90
  longitude: number;   // -180 to 180
}

interface Location extends Coordinates {
  altitude?: number;   // meters MSL
  accuracy?: number;   // meters
  heading?: number;    // degrees 0-360
  speed?: number;      // meters/second
}
```

### User Profile Extensibility

```typescript
interface UserProfile {
  // Basic identity
  id: string;
  username: string;
  email: string;
  
  // Demographics
  age: number;
  gender: Gender; // 'male' | 'female' | 'non-binary' | 'prefer-not-to-say'
  
  // Profile content
  avatar?: string;
  bio?: string;
  
  // Attributes (mixtures of predefined and custom)
  skills: (PredefinedSkill | string)[];
  interests: (PredefinedInterest | string)[];
  
  // Status
  location: Location;
  isOnline?: boolean;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}
```

### Filter Composition

```typescript
interface InteractionFilter {
  id: string;
  name: string;
  
  // Hard constraints
  ageFilter: { minAge: number; maxAge: number };
  distanceFilter: { maxDistanceKm: number };
  genderFilter: { genders: Gender[] };
  
  // Soft constraints (optional)
  interestFilter?: {
    selectedInterests: string[];
    matchType: 'any' | 'all';
  };
  skillFilter?: {
    selectedSkills: string[];
    matchType: 'any' | 'all';
  };
  
  // Metadata
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

## Performance Characteristics

### Time Complexity

| Operation | Complexity | Notes |
|-----------|-----------|-------|
| Get nearby users | O(n) | Linear scan of all users |
| Filter users | O(n × m) | n users × m filter checks |
| Calculate distance | O(1) | Haversine formula |
| Sort by distance | O(n log n) | Array.sort() |
| View profile | O(1) | Direct object access |

### Space Complexity

| Data | Size | Notes |
|------|------|-------|
| UserProfile | ~2-3 KB | Typical object size |
| Event | ~1-2 KB | Including metadata |
| Location | ~100 bytes | 4 coordinates |
| Cached users | O(n) | n = users in radius |

## State Management Strategy

### Why Context API?

- Simple state for current project scope
- No external dependencies
- Easy to migrate to Redux/Zustand later
- Good for user authentication state

### Data Persistence Options

**Current:** In-memory (resets on app reload)

**Future Options:**
1. **AsyncStorage**: Simple key-value store
2. **SQLite**: Local database via React Native SQLite
3. **Realm**: Object database
4. **Redux Persist**: Persists Redux store to AsyncStorage

### Initialize User Data

```typescript
// UserContext.tsx initialization
useEffect(() => {
  const initializeUser = async () => {
    // 1. Check if user logged in (token in AsyncStorage)
    // 2. If not, redirect to login
    // 3. If yes, fetch user profile from backend
    // 4. Get location services ready
    // 5. Set up location update subscription
  };
  
  initializeUser();
}, []);
```

## Navigation Architecture

### Tab-Based with Nested Stacks

```
Tab.Navigator
├── HomeTab → HomeStackNavigator
│   ├── HomeScreen (initial)
│   ├── MapScreen (push)
│   └── ProfileDetailScreen (push)
├── EventsTab → EventsStackNavigator
│   └── EventsScreen (initial)
└── ProfileTab → Direct component
    └── Profile management
```

### Navigation Props Type

```typescript
// For screen components
type HomeScreenProps = {
  navigation: NavigationProp<any>;
  route: RouteProp<any, 'HomeMain'>;
};

// Using hooks (preferred)
const navigation = useNavigation();
const route = useRoute();
```

## API Integration Structure

Ready for backend connection:

```typescript
// services/APIService.ts (Future)
class APIService {
  static baseURL = process.env.API_BASE_URL;
  
  // Auth
  static async login(email: string, password: string)
  static async signup(user: Partial<UserProfile>)
  
  // Users
  static async getUser(id: string)
  static async updateProfile(id: string, updates: Partial<UserProfile>)
  static async getNearbyUsers(location: Coordinates, radius: number)
  
  // Filtering
  static async saveFilter(userId: string, filter: InteractionFilter)
  static async getFilters(userId: string)
  
  // Interactions
  static async sendRequest(from: string, to: string)
  static async acceptRequest(from: string, to: string)
  static async blockUser(userId: string, blockedId: string)
  
  // Events
  static async getEvents(location: Coordinates, radius: number)
  static async createEvent(event: Event)
  static async joinEvent(userId: string, eventId: string)
}
```

## Error Handling Strategy

### Current Implementation

```typescript
try {
  const location = await LocationService.getCurrentLocation();
  if (!location) {
    Alert.alert('Error', 'Could not get location');
    return;
  }
} catch (error) {
  console.error('Location error:', error);
  Alert.alert('Error', error.message);
}
```

### Future Improvements

1. **Error Codes** - Standardized error codes
2. **User Feedback** - Toast notifications, snackbars
3. **Retry Logic** - Exponential backoff for network errors
4. **Error Boundaries** - Catch React component errors
5. **Logging** - Send errors to backend service (Sentry, etc.)

## Testing Strategy

### Unit Testing

```typescript
// services/__tests__/FilterService.test.ts
describe('FilterService', () => {
  test('passesAgeFilter correctly', () => {
    const filter = FilterService.createDefaultAgeFilter(30);
    expect(FilterService.passesAgeFilter(28, filter)).toBe(true);
    expect(FilterService.passesAgeFilter(23, filter)).toBe(false);
  });
});
```

### Integration Testing

```typescript
// screens/__tests__/HomeScreen.test.tsx
describe('HomeScreen', () => {
  test('loads and displays nearby users', async () => {
    // Mock UserContext
    // Render HomeScreen
    // Verify ProfileCards are rendered
  });
});
```

### E2E Testing (Future)

```typescript
// Use Detox for E2E testing
// Test complete user flows:
// - Login → See nearby users → Apply filters → View profile
```

## Scalability Considerations

### Current Limits

- Renders ~20-50 users comfortably
- Map performance OK with <100 markers
- Location updates every 10 seconds

### Scaling Solutions

1. **Pagination**: Load users in batches
2. **Clustering**: Group nearby users on map
3. **Virtualization**: Virtual FlatList for large lists
4. **Caching**: Cache filter results
5. **Background Jobs**: Use background location, sync in batches
6. **Database**: Move from in-memory to proper DB

### Target Scale

- **Phase 1** (Current): 1000 DAU, local testing
- **Phase 2** (Backend): 10,000 DAU, production API
- **Phase 3** (Optimization): 100,000+ DAU, clustering & caching

## Security Considerations

### Current State (Development)

- No authentication (mock user only)
- No data encryption
- No API key management

### Production Readiness

- [ ] Implement JWT authentication
- [ ] Hash sensitive user data
- [ ] Encrypt location data in transit
- [ ] Use HTTPS/TLS for all requests
- [ ] Secure credential storage (Keychain/Keystore)
- [ ] Input validation & sanitization
- [ ] Rate limiting on API endpoints
- [ ] User privacy controls

## Future Enhancements

### Near-term (3-6 months)
- [ ] Real backend API integration
- [ ] User authentication (login/signup)
- [ ] Direct messaging system
- [ ] Push notifications
- [ ] User ratings & reviews

### Mid-term (6-12 months)
- [ ] Advanced matching algorithm
- [ ] Video profiles
- [ ] Event ticketing
- [ ] Payment integration
- [ ] Social features (feed, stories)

### Long-term (12+ months)
- [ ] AI-powered recommendations
- [ ] Offline mode with sync
- [ ] Web app version
- [ ] Admin dashboard
- [ ] Analytics & insights

---

**Document Version:** 1.0  
**Last Updated:** April 2026
