/**
 * ProfileDetailScreen Component
 * Detailed view of a user profile
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { UserProfile } from '../types';

interface ProfileDetailScreenProps {
  user: UserProfile;
  distanceKm?: number;
  onConnect?: (userId: string) => void;
  onBlock?: (userId: string) => void;
  onClose?: () => void;
}

export const ProfileDetailScreen: React.FC<ProfileDetailScreenProps> = ({
  user,
  distanceKm,
  onConnect,
  onBlock,
  onClose,
}) => {
  const handleConnect = () => {
    Alert.alert('Success', `You've sent a connection request to ${user.username}`);
    onConnect?.(user.id);
  };

  const handleBlock = () => {
    Alert.alert(
      'Block User',
      `Are you sure you want to block ${user.username}?`,
      [
        { text: 'Cancel', onPress: () => {} },
        {
          text: 'Block',
          onPress: () => {
            Alert.alert('Blocked', `${user.username} has been blocked`);
            onBlock?.(user.id);
          },
          style: 'destructive',
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header with close button */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={styles.closeButton} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Profile Image */}
        <Image source={{ uri: user.avatar }} style={styles.profileImage} />

        {/* Status Indicator */}
        {user.isOnline && <View style={styles.onlineIndicator} />}

        {/* Basic Info */}
        <View style={styles.infoSection}>
          <View style={styles.nameRow}>
            <View>
              <Text style={styles.name}>{user.username}</Text>
              <Text style={styles.ageGender}>
                {user.age} years old, {user.gender}
              </Text>
            </View>
            {distanceKm !== undefined && (
              <View style={styles.distanceBadge}>
                <Text style={styles.distanceText}>
                  {distanceKm.toFixed(1)} km
                </Text>
              </View>
            )}
          </View>

          {user.bio && (
            <Text style={styles.bio}>{user.bio}</Text>
          )}

          <View style={styles.statusRow}>
            <View style={[styles.statusBadge, user.isOnline && styles.statusOnline]}>
              <Text style={styles.statusText}>
                {user.isOnline ? '🟢 Online' : '🔘 Offline'}
              </Text>
            </View>
            <Text style={styles.joinDate}>
              Joined {new Date(user.createdAt).toLocaleDateString()}
            </Text>
          </View>
        </View>

        {/* Skills Section */}
        {user.skills.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Skills</Text>
            <View style={styles.tagsContainer}>
              {user.skills.map((skill, index) => (
                <View key={`${skill}-${index}`} style={styles.skillTag}>
                  <Text style={styles.skillTagText}>{skill}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Interests Section */}
        {user.interests.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interests</Text>
            <View style={styles.tagsContainer}>
              {user.interests.map((interest, index) => (
                <View key={`${interest}-${index}`} style={styles.interestTag}>
                  <Text style={styles.interestTagText}>{interest}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Get in Touch</Text>
          {user.email && (
            <TouchableOpacity style={styles.contactItem}>
              <Text style={styles.contactLabel}>📧 Email</Text>
              <Text style={styles.contactValue}>{user.email}</Text>
            </TouchableOpacity>
          )}
          {user.phone && (
            <TouchableOpacity style={styles.contactItem}>
              <Text style={styles.contactLabel}>📱 Phone</Text>
              <Text style={styles.contactValue}>{user.phone}</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.spacer} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity
          style={[styles.actionButton, styles.blockButton]}
          onPress={handleBlock}
        >
          <Text style={styles.blockButtonText}>Block</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.connectButton]}
          onPress={handleConnect}
        >
          <Text style={styles.connectButtonText}>Connect 💬</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  closeButton: {
    width: 50,
  },
  closeButtonText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  profileImage: {
    width: '100%',
    height: 350,
    backgroundColor: '#f0f0f0',
  },
  onlineIndicator: {
    position: 'absolute',
    top: 70,
    right: 16,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#4CAF50',
    borderWidth: 3,
    borderColor: '#fff',
  },
  infoSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  ageGender: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  distanceBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  distanceText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4CAF50',
  },
  bio: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  statusBadge: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusOnline: {
    backgroundColor: '#E8F5E9',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
  },
  joinDate: {
    fontSize: 11,
    color: '#999',
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  skillTagText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1976D2',
  },
  interestTag: {
    backgroundColor: '#F3E5F5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#9C27B0',
  },
  interestTagText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#7B1FA2',
  },
  contactItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  contactLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  contactValue: {
    fontSize: 12,
    color: '#666',
  },
  spacer: {
    height: 20,
  },
  actionContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blockButton: {
    backgroundColor: '#ffebee',
    borderWidth: 1,
    borderColor: '#f44336',
  },
  blockButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f44336',
  },
  connectButton: {
    backgroundColor: '#2196F3',
  },
  connectButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
});

export default ProfileDetailScreen;
