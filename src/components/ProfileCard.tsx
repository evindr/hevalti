/**
 * ProfileCard Component
 * Displays a user's profile information with action buttons
 */

import React from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  ScrollView,
} from 'react-native';
import { UserProfile } from '../types';
import { formatDistance } from '../services/LocationService';

interface ProfileCardProps {
  user: UserProfile;
  distanceKm?: number;
  onInteract?: (userId: string) => void;
  onViewProfile?: (userId: string) => void;
  onBlock?: (userId: string) => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({
  user,
  distanceKm,
  onInteract,
  onViewProfile,
  onBlock,
}) => {
  const { width } = Dimensions.get('window');
  const cardWidth = width - 24; // 12px padding on each side

  return (
    <View style={[styles.card, { width: cardWidth }]}>
      {/* Avatar */}
      <Image source={{ uri: user.avatar }} style={styles.avatar} />

      {/* Online Status Indicator */}
      {user.isOnline && <View style={styles.onlineIndicator} />}

      {/* Basic Info */}
      <View style={styles.infoContainer}>
        <View style={styles.headerRow}>
          <Text style={styles.name}>
            {user.username}, {user.age}
          </Text>
          {distanceKm !== undefined && (
            <Text style={styles.distance}>{formatDistance(distanceKm)}</Text>
          )}
        </View>

        {user.bio && <Text style={styles.bio}>{user.bio}</Text>}

        {/* Gender */}
        <View style={styles.attributeRow}>
          <Text style={styles.label}>Gender:</Text>
          <Text style={styles.value}>{user.gender}</Text>
        </View>

        {/* Skills */}
        {user.skills.length > 0 && (
          <View style={styles.tagContainer}>
            <Text style={styles.label}>Skills:</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.tagsScroll}
            >
              {user.skills.slice(0, 5).map((skill, index) => (
                <View key={`${skill}-${index}`} style={styles.tag}>
                  <Text style={styles.tagText}>{skill}</Text>
                </View>
              ))}
              {user.skills.length > 5 && (
                <Text style={styles.moreIndicator}>+{user.skills.length - 5}</Text>
              )}
            </ScrollView>
          </View>
        )}

        {/* Interests */}
        {user.interests.length > 0 && (
          <View style={styles.tagContainer}>
            <Text style={styles.label}>Interests:</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.tagsScroll}
            >
              {user.interests.slice(0, 5).map((interest, index) => (
                <View key={`${interest}-${index}`} style={styles.interestTag}>
                  <Text style={styles.tagText}>{interest}</Text>
                </View>
              ))}
              {user.interests.length > 5 && (
                <Text style={styles.moreIndicator}>+{user.interests.length - 5}</Text>
              )}
            </ScrollView>
          </View>
        )}
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.button, styles.blockButton]}
          onPress={() => onBlock?.(user.id)}
        >
          <Text style={styles.blockButtonText}>Block</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.viewButton]}
          onPress={() => onViewProfile?.(user.id)}
        >
          <Text style={styles.buttonText}>View Profile</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.interactButton]}
          onPress={() => onInteract?.(user.id)}
        >
          <Text style={styles.buttonText}>Connect</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 16,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: 300,
    backgroundColor: '#f0f0f0',
  },
  onlineIndicator: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#4CAF50',
    borderWidth: 3,
    borderColor: '#fff',
  },
  infoContainer: {
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  distance: {
    fontSize: 14,
    color: '#666',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bio: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontStyle: 'italic',
  },
  attributeRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  label: {
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
    fontSize: 13,
  },
  value: {
    color: '#666',
    fontSize: 13,
    textTransform: 'capitalize',
  },
  tagContainer: {
    marginBottom: 12,
  },
  tagsScroll: {
    marginTop: 6,
  },
  tag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  interestTag: {
    backgroundColor: '#F3E5F5',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#9C27B0',
  },
  tagText: {
    fontSize: 12,
    color: '#333',
    fontWeight: '500',
  },
  moreIndicator: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
    paddingHorizontal: 6,
    paddingVertical: 5,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 12,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  button: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockButton: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#f44336',
  },
  viewButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#999',
  },
  interactButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  blockButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f44336',
  },
});

export default ProfileCard;
