import React, { useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';
import MapView from 'react-native-maps';
import { UserProvider } from './src/context/UserContext';
import HomeScreen from './src/screens/HomeScreen';
import MapScreen from './src/screens/MapScreen';
import EventsScreen from './src/screens/EventsScreen';
import ProfileDetailScreen from './src/screens/ProfileDetailScreen';
import { UserProfile, Event } from './src/types';
import { seedUsers } from './src/utils/seedData';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Home Stack Navigator
 */
const HomeStackNavigator = () => {
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [selectedDistance, setSelectedDistance] = useState<number>(0);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="HomeMain" component={HomeScreen} />
      <Stack.Screen
        name="Map"
        options={{
          animationEnabled: true,
        }}
      >
        {() => (
          <MapScreen
            users={seedUsers}
            onUserSelected={(user, distance) => {
              setSelectedUser(user);
              setSelectedDistance(distance);
            }}
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="ProfileDetail"
        options={{
          animationEnabled: true,
        }}
      >
        {() => (
          <ProfileDetailScreen
            user={selectedUser}
            distanceKm={selectedDistance}
            onConnect={() => {}}
            onBlock={() => {}}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

/**
 * Events Stack Navigator
 */
const EventsStackNavigator = () => {
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="EventsList"
        options={{
          animationEnabled: true,
        }}
      >
        {() => (
          <EventsScreen
            onEventDetails={(event) => {
              setSelectedEvent(event);
              // Navigate to event detail
            }}
          />
        )}
      </Stack.Screen>
    </Stack.Navigator>
  );
};

/**
 * Main App Component with Tab Navigation
 */
const MainApp = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarLabel: undefined,
        tabBarIcon: ({ color, size }) => {
          let icon = '🏠';
          if (route.name === 'HomeTab') icon = '🏠';
          else if (route.name === 'EventsTab') icon = '📅';
          else if (route.name === 'ProfileTab') icon = '👤';

          return <Text style={{ fontSize: 24 }}>{icon}</Text>;
        },
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#eee',
          paddingVertical: 8,
          paddingBottom: 12,
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{ title: 'Explore' }}
      />
      <Tab.Screen
        name="EventsTab"
        component={EventsStackNavigator}
        options={{ title: 'Events' }}
      />
      <Tab.Screen
        name="ProfileTab"
        options={{
          title: 'Profile',
          headerShown: false,
        }}
      >
        {() => (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 10 }}>
              Your Profile
            </Text>
            <Text style={{ color: '#999' }}>Profile management coming soon</Text>
          </View>
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

/**
 * Root App Component
 */
const App = () => {
  return (
    <UserProvider>
      <NavigationContainer>
        <MainApp />
      </NavigationContainer>
    </UserProvider>
  );
};

export default App;
