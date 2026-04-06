# Hevalti - Visual Architecture & Flow Diagrams

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                     HEVALTI MOBILE APP                          │
┌──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │              React Native UI Layer                        │  │
│  ├───────────────────────────────────────────────────────────┤  │
│  │                                                            │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │  │
│  │  │ HomeScreen  │  │ MapScreen   │  │ EventScreen │      │  │
│  │  │ Discovery   │  │ Location    │  │ Events      │      │  │
│  │  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘      │  │
│  │         │                │                │              │  │
│  │  ┌─────────────────┐ ┌────────────────────────┐         │  │
│  │  │ ProfileCard     │ │ ProfileDetailScreen    │         │  │
│  │  │ EventCard       │ │ FilterModal            │         │  │
│  │  └────────┬────────┘ └──────────┬─────────────┘         │  │
│  │           │                     │                        │  │
│  └───────────┼─────────────────────┼────────────────────────┘  │
│              │                     │                            │
│  ┌───────────┴─────────────────────┴────────────────────────┐  │
│  │         UserContext (Global State)                       │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │ • currentUser        • location        • isLoading        │  │
│  │ • currentFilter      • error           • logout()         │  │
│  │ • updateProfile()    • updateFilter()                     │  │
│  └────────────┬──────────────────────────────────┬──────────┘  │
│               │                                  │              │
│  ┌────────────┴──────────────────┬───────────────┴───────────┐ │
│  │     Service Layer             │                           │ │
│  │  ┌──────────────────────────┐│ ┌──────────────────────┐   │ │
│  │  │  LocationService         ││ │ FilterService        │   │ │
│  │  ├──────────────────────────┤│ ├──────────────────────┤   │ │
│  │  │ • getCurrentLocation()   ││ │ • passesAgeFilter()  │   │ │
│  │  │ • watchLocation()        ││ │ • passesGenderFilter()   │ │
│  │  │ • calculateDistance()    ││ │ • filterUsers()      │   │ │
│  │  │ • calculateBearing()     ││ │ • getFilterStats()   │   │ │
│  │  │ • reverseGeocode()       ││ │ • suggestFilters()   │   │ │
│  │  │ • filterNearbyUsers()    ││ └──────────────────────┘   │ │
│  │  └────────────┬─────────────┘└────────────┬──────────────┘ │
│  └───────────────┼────────────────────────────┼────────────────┘ │
│                  │                            │                  │
│  ┌───────────────┴────────────────────────────┴────────────────┐ │
│  │              External Services                             │ │
│  ├────────────────────────────────────────────────────────────┤ │
│  │                                                             │ │
│  │  ┌────────────────┐  ┌────────────────┐  ┌───────────────┐ │ │
│  │  │ expo-location  │  │ react-native   │  │ Mock Data     │ │ │
│  │  │ (GPS)          │  │ -maps          │  │ (seedData.ts) │ │ │
│  │  │                │  │ (Google Maps)  │  │               │ │ │
│  │  └────────────────┘  └────────────────┘  └───────────────┘ │ │
│  │                                                             │ │
│  └─────────────────────────────────────────────────────────────┘ │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
       
       Future: Backend API (Firebase, Node.js, etc.)
├──────────────────────────────────────────────────────────┤
│ • User Management    • Event Management  • Messaging     │
│ • Authentication     • Push Notifications • Analytics     │
│ • Database (SQL)     • File Storage (S3)  • Caching       │
└──────────────────────────────────────────────────────────┘
```

## App Navigation Flow

```
                        App.tsx (Entry)
                            │
        ┌───────────────────┴───────────────────┐
        │                                       │
    UserProvider                        NavigationContainer
    (Global State)                                │
        │                                        │
        └────────────────────┬────────────────────┤
                             │
                         MainApp
                    (Tab Navigator)
                             │
        ┌────────────────────┼────────────────────┐
        │                    │                    │
    HomeTab            EventsTab            ProfileTab
    (Stack)            (Stack)              (Direct)
        │                  │                    │
        ├─ HomeScreen      ├─ EventsScreen     └─ Profile UI
        ├─ MapScreen       └─ [Event Details]   (Coming Soon)
        └─ ProfileDetail
```

## User Discovery Flow (Detailed)

```
1. App Launches
   ├─ UserContext initializes
   ├─ Get mock user or fetch from backend
   ├─ Request location permissions
   └─ Create default filter (±5 years, 50km)
          
2. HomeScreen Mounts
   ├─ Get currentUser from context
   ├─ Display "Finding nearby users..."
   ├─ Call LocationService.getCurrentLocation()
   │  └─ Returns: { latitude, longitude, accuracy, ... }
   └─ Call LocationService.getNearbyUsersWithBearing()
      └─ Gets all users
      └─ Calculates distance to each
      └─ Sorts by distance
      └─ Returns: [{ user, distanceKm, bearing }, ...]

3. Apply Current Filter
   ├─ Get currentFilter from context
   ├─ Call FilterService.filterUsers()
   │  ├─ Check age (25-35 for 30-year-old)
   │  ├─ Check gender preferences
   │  ├─ Check distance (50km max)
   │  ├─ Check interests if specified
   │  └─ Check skills if specified
   ├─ Return matching users only
   └─ Display in FlatList with ProfileCard

4. User Interactions (for each profile)
   ├─ View Full Profile
   │  └─ Navigate to ProfileDetailScreen
   │     └─ Show all details: avatar, bio, skills, interests
   │
   ├─ Send Connection Request
   │  ├─ Show alert "Request sent"
   │  ├─ (Future: Save to backend)
   │  └─ Keep profile visible
   │
   └─ Block User
      ├─ Remove from list
      ├─ Show alert "User blocked"
      └─ (Future: Save to backend)

5. Apply Different Filter
   ├─ Tap filter icon (⚙️)
   ├─ FilterModal opens
   ├─ Adjust sliders and selections
   ├─ Tap "Apply"
   └─ Reload users with new filter
      └─ Show updated count and list
```

## Location-Based Filtering Algorithm

```
For Current User (Age: 30, Location: 40.7128°N, 74.0060°W)
With Filter: Min Age 25, Max Age 35, Distance 50km

FOR EACH USER in all_users:
   
   Step 1: Calculate Distance
   ├─ Use Haversine formula
   ├─ Input: user.location (lat, lon)
   ├─ Output: distance in kilometers
   └─ Example: Sarah is 2.5km away
   
   Step 2: Check Distance Filter
   ├─ if distance > maxDistanceKm (50): SKIP ✗
   ├─ if distance <= maxDistanceKm: PASS ✓
   └─ Sarah: 2.5 ≤ 50 ✓ PASS
   
   Step 3: Check Age Filter
   ├─ if user.age < minAge (25): SKIP ✗
   ├─ if user.age > maxAge (35): SKIP ✗
   ├─ if minAge ≤ user.age ≤ maxAge: PASS ✓
   └─ Sarah (26): 25 ≤ 26 ≤ 35 ✓ PASS
   
   Step 4: Check Gender Filter
   ├─ if user.gender not in genders: SKIP ✗
   ├─ if user.gender in genders: PASS ✓
   └─ Sarah (female): female in [male, female, non-binary] ✓ PASS
   
   Step 5: Check Interest Filter (if specified)
   ├─ User must have at least 1 matching interest
   │  OR all matching interests (depending on mode)
   └─ Sarah's interests [Photography, Hiking] match filter ✓ PASS
   
   Step 6: Final Result
   └─ Sarah PASSES ALL FILTERS ✓
      └─ Add to results list

FINAL OUTPUT:
   Compatible Users: [Sarah (2.5km), John (8.2km), Emily (15km), ...]
   Sort by: Distance (closest first)
   Display: ProfileCard for each user
```

## Map View Data Flow

```
MapScreen Initialization:
   │
   ├─ Get currentUser location
   │  └─ LocationService.getCurrentLocation()
   │
   ├─ Get nearby users with bearing
   │  └─ LocationService.getNearbyUsersWithBearing()
   │     ├─ Distance = Haversine(current, other)
   │     └─ Bearing = Atan2(lat diff, lon diff)
   │
   ├─ Apply current filter
   │  └─ FilterService.filterUsers()
   │
   ├─ Display on MapView
   │  ├─ Current user marker (blue, center)
   │  ├─ Other users markers (green, scattered)
   │  └─ Click marker → Show user info card
   │
   └─ User clicks marker
      ├─ Show selected user info card
      ├─ Display distance and bearing
      └─ "View Profile" button
         └─ Navigate to ProfileDetailScreen
```

## Event Discovery Flow

```
EventsScreen:
   │
   ├─ Load Events
   │  └─ Get from seedData (mock) or API (future)
   │
   ├─ Display All Events
   │  └─ Sorted by start time (upcoming first)
   │
   ├─ Filter by Category
   │  ├─ Show: outdoor, social, wellness, food, etc.
   │  ├─ Select category
   │  └─ Show only matching events
   │
   ├─ For Each Event (EventCard):
   │  ├─ Show title, creator, description
   │  ├─ Show date/time
   │  ├─ Show attendee count / max capacity
   │  ├─ Show available spots (if room)
   │  │
   │  └─ User Actions:
   │     ├─ View Details button
   │     │  └─ Show full event information
   │     │
   │     └─ Join/Joined button
   │        ├─ Join: Add currentUser to attendeesIds
   │        ├─ Leave: Remove currentUser from attendeesIds
   │        └─ Toggle button state
   │
   └─ Full Capacity Events
      └─ Show as "Event Full"
         └─ Disable join button
```

## State Management Data Flow

```
UserContext:
┌─────────────────────────────────────────┐
│                                          │
│  State Variables:                        │
│  • currentUser: UserProfile | null       │
│  • currentFilter: InteractionFilter      │
│  • isLoading: boolean                    │
│  • error: string | null                  │
│  • location: Location | null             │
│                                          │
│  Methods:                                │
│  • setCurrentUser(user)                  │
│  • updateUserProfile(updates)            │
│  • updateUserLocation(location)          │
│  • updateInteractionFilter(filter)       │
│  • getCurrentFilter() → InteractionFilter│
│  • logout()                              │
│                                          │
└─────────────────────────────────────────┘
        │                    │
        └────────────────────┴──────────────────┐
                                                 │
        ┌────────────────────────────────────────┤
        │                                        │
    HomeScreen              MapScreen        EventsScreen
    ├─ useUser() hook       ├─ useUser()    ├─ useUser()
    ├─ currentUser          ├─ location     └─ [not using yet]
    ├─ getCurrentFilter()   └─ getCurrentFilter()
    └─ updateFilter()
```

## Component Hierarchy Tree

```
App.tsx
└── UserProvider
    └── NavigationContainer
        └── MainApp (Tab Navigator)
            │
            ├── HomeTab (Stack Navigator)
            │   ├── HomeScreen
            │   │   ├── ProfileCard x N
            │   │   │   ├── Image
            │   │   │   ├── UserInfo
            │   │   │   ├── SkillTags
            │   │   │   └── ActionButtons
            │   │   │       ├── Block Button
            │   │   │       ├── View Button
            │   │   │       └── Connect Button
            │   │   └── FilterModal
            │   │       ├── AgeSliders
            │   │       ├── DistanceSlider
            │   │       ├── GenderCheckboxes
            │   │       ├── InterestTags
            │   │       └── ApplyButton
            │   │
            │   ├── MapScreen
            │   │   ├── MapView (Google Maps)
            │   │   │   ├── UserLocation Marker
            │   │   │   └── NearbyUser Markers x N
            │   │   ├── InfoCard
            │   │   │   ├── Username
            │   │   │   ├── Distance
            │   │   │   └── ViewProfileButton
            │   │   └── StatsCard
            │   │
            │   └── ProfileDetailScreen
            │       ├── ProfileImage
            │       ├── UserBasicInfo
            │       ├── BioSection
            │       ├── SkillsSection
            │       │   └── SkillTags x N
            │       ├── InterestsSection
            │       │   └── InterestTags x N
            │       ├── ContactSection
            │       └── ActionButtons
            │           ├── BlockButton
            │           └── ConnectButton
            │
            ├── EventsTab (Stack Navigator)
            │   ├── EventsScreen
            │   │   ├── CategoryFilter (Chips)
            │   │   │   └── CategoryChip x N
            │   │   └── EventsList
            │   │       └── EventCard x N
            │   │           ├── Title
            │   │           ├── Creator
            │   │           ├── Description
            │   │           ├── Details
            │   │           │   ├── Location
            │   │           │   ├── DateTime
            │   │           │   └── Attendees
            │   │           └── ActionButtons
            │   │               ├── DetailsButton
            │   │               └── JoinButton
            │   │
            │   └── EventDetailScreen (Future)
            │
            └── ProfileTab
                └── Profile UI (Coming Soon)
```

## Filter Selection Matrix

```
Age Filter Decision Tree:
┌─────────────────────────────────────────┐
│ User Age: 30                            │
├─────────────────────────────────────────┤
│ Default Filter: 25 - 35 (±5 years)     │
│                                         │
│ Candidates:                             │
│ • Age 20 → FAIL (< 25)                 │
│ • Age 25 → PASS (= min)                │
│ • Age 26 → PASS (within range)         │
│ • Age 30 → PASS (same age)             │
│ • Age 35 → PASS (= max)                │
│ • Age 40 → FAIL (> 35)                 │
│                                         │
│ Custom Filter: 23 - 40                 │
│ • Age 20 → FAIL (< 23)                 │
│ • Age 23 → PASS (= min)                │
│ • Age 35 → PASS (within range)         │
│ • Age 40 → PASS (= max)                │
│ • Age 45 → FAIL (> 40)                 │
└─────────────────────────────────────────┘

Distance Filter Zones:
┌──────────────────────────────────────────┐
│ User Location: 40.7128°N, 74.0060°W    │
├──────────────────────────────────────────┤
│ Default: 50 km radius                   │
│                                          │
│ Distance Zones:                          │
│ Zone 1: 0-2 km     (Walking distance)   │
│ Zone 2: 2-10 km    (Short drive)        │
│ Zone 3: 10-30 km   (Medium drive)       │
│ Zone 4: 30-50 km   (Long drive)         │
│ Zone 5: >50 km     (Not included)       │
│                                          │
│ Custom Settings:                         │
│ • Conservative: 10 km                   │
│ • Standard: 50 km (default)             │
│ • Exploratory: 100 km                   │
│ • Very Far: 200 km                      │
└──────────────────────────────────────────┘

Interest Matching Modes:
┌──────────────────────────────────────────┐
│ User Interests: [Photography,            │
│                  Hiking,                 │
│                  Technology]             │
├──────────────────────────────────────────┤
│ Filter Mode: ANY (at least one match)   │
│ • Sarah (Photography, Cooking) → PASS   │
│   └─ Match: Photography ✓               │
│ • Bob (Gaming, Coding) → PASS           │
│   └─ Match: Technology ✓                │
│ • Charlie (Reading, History) → FAIL     │
│   └─ No matching interests              │
│                                          │
│ Filter Mode: ALL (all must match)       │
│ • Sarah (Photography, Hiking,           │
│          Technology) → PASS             │
│   └─ All 3 interests match ✓            │
│ • Bob (Photography, Hiking) → FAIL      │
│   └─ Missing Technology                 │
│ • Charlie (Photography, Hiking,         │
│            Technology, Reading) → PASS  │
│   └─ Has all 3 + extras ✓              │
└──────────────────────────────────────────┘
```

## Data Type Relationships

```
UserProfile
├─ id: string
├─ username: string
├─ email: string
├─ age: number
├─ gender: Gender (enum)
├─ avatar: string (URL)
├─ bio: string
├─ location: Coordinates
│  ├─ latitude: number
│  └─ longitude: number
├─ skills: (PredefinedSkill | string)[]
├─ interests: (PredefinedInterest | string)[]
├─ isOnline: boolean
├─ createdAt: Date
└─ updatedAt: Date

InteractionFilter
├─ id: string
├─ name: string
├─ ageFilter: AgeFilter
│  ├─ minAge: number
│  └─ maxAge: number
├─ distanceFilter: DistanceFilter
│  └─ maxDistanceKm: number
├─ genderFilter: GenderFilter
│  └─ genders: Gender[]
├─ interestFilter?: InterestFilter
│  ├─ selectedInterests: string[]
│  └─ matchType: 'any' | 'all'
├─ skillFilter?: SkillFilter
│  ├─ selectedSkills: string[]
│  └─ matchType: 'any' | 'all'
├─ isActive: boolean
├─ createdAt: Date
└─ updatedAt: Date

NearbyUser
├─ user: UserProfile
├─ distanceKm: number
└─ bearing?: number (0-360)

Event
├─ id: string
├─ creatorId: string
├─ creatorName: string
├─ title: string
├─ description: string
├─ location: Coordinates
├─ locationName: string
├─ startDateTime: Date
├─ endDateTime: Date
├─ category: string
├─ maxAttendees?: number
├─ attendeesIds: string[]
├─ isPublic: boolean
├─ createdAt: Date
└─ updatedAt: Date
```

---

**These diagrams show how all components work together to create a seamless user experience.**

*Generated: April 5, 2026*
