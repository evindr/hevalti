/**
 * @format
 */

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

jest.mock('../src/services/LocationService', () => ({
  __esModule: true,
  default: {
    getCurrentLocation: jest.fn().mockResolvedValue({
      latitude: 40.7128,
      longitude: -74.006,
    }),
    getNearbyUsersWithBearing: jest.fn().mockReturnValue([]),
  },
  formatDistance: jest.fn((distanceKm) => `${distanceKm}km`),
}));

jest.mock('react-native-maps', () => {
  const ReactLib = require('react');
  const { View } = require('react-native');

  const MockMapView = ({ children }) =>
    ReactLib.createElement(View, null, children);
  const MockMarker = ({ children }) =>
    ReactLib.createElement(View, null, children);

  return {
    __esModule: true,
    default: MockMapView,
    Marker: MockMarker,
    PROVIDER_GOOGLE: 'google',
  };
});

test('renders correctly', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
