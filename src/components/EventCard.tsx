/**
 * EventCard Component
 * Displays event information
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Event } from '../types';

interface EventCardProps {
  event: Event;
  onJoin?: (eventId: string) => void;
  onViewDetails?: (eventId: string) => void;
  isAttending?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onJoin,
  onViewDetails,
  isAttending = false,
}) => {
  const { width } = Dimensions.get('window');
  const cardWidth = width - 24;

  const formatDateTime = (date: Date) => {
    return new Date(date).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const remainingSlots =
    event.maxAttendees && event.attendeesIds.length > 0
      ? event.maxAttendees - event.attendeesIds.length
      : null;

  const spotsLeft = remainingSlots !== null && remainingSlots > 0 ? remainingSlots : 0;

  return (
    <View style={[styles.card, { width: cardWidth }]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{event.title}</Text>
          <Text style={styles.creator}>by {event.creatorName}</Text>
        </View>
        <View
          style={[
            styles.categoryBadge,
            { backgroundColor: getCategoryColor(event.category) },
          ]}
        >
          <Text style={styles.categoryText}>{event.category}</Text>
        </View>
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {event.description}
      </Text>

      <View style={styles.detailsContainer}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📍 Location:</Text>
          <Text style={styles.detailValue}>{event.locationName}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>📅 Date:</Text>
          <Text style={styles.detailValue}>{formatDateTime(event.startDateTime)}</Text>
        </View>

        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>👥 Attendees:</Text>
          <Text style={styles.detailValue}>
            {event.attendeesIds.length}
            {event.maxAttendees ? `/${event.maxAttendees}` : ''}
          </Text>
        </View>

        {spotsLeft > 0 && (
          <Text style={styles.spotsAvailable}>{spotsLeft} spots available</Text>
        )}
      </View>

      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.button, styles.detailsButton]}
          onPress={() => onViewDetails?.(event.id)}
        >
          <Text style={styles.detailsButtonText}>Details</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.button,
            isAttending ? styles.joinedButton : styles.joinButton,
          ]}
          onPress={() => onJoin?.(event.id)}
        >
          <Text style={[styles.buttonText, isAttending && styles.joinedText]}>
            {isAttending ? '✓ Joined' : 'Join'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const getCategoryColor = (category: string): string => {
  const colors: { [key: string]: string } = {
    outdoor: '#81C784',
    social: '#64B5F6',
    wellness: '#FFB74D',
    food: '#F08080',
    workshop: '#9575CD',
    meetup: '#4DB8FF',
    default: '#999',
  };
  return colors[category.toLowerCase()] || colors.default;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
    marginBottom: 12,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  titleContainer: {
    flex: 1,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  creator: {
    fontSize: 12,
    color: '#999',
  },
  categoryBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#fff',
    textTransform: 'capitalize',
  },
  description: {
    fontSize: 13,
    color: '#666',
    paddingHorizontal: 12,
    paddingTop: 8,
    marginBottom: 8,
  },
  detailsContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fafafa',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  detailValue: {
    fontSize: 12,
    color: '#666',
    flex: 1,
    textAlign: 'right',
  },
  spotsAvailable: {
    fontSize: 11,
    color: '#4CAF50',
    fontWeight: '600',
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    padding: 10,
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  button: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#999',
  },
  detailsButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#333',
  },
  joinButton: {
    backgroundColor: '#2196F3',
  },
  joinedButton: {
    backgroundColor: '#E8F5E9',
    borderWidth: 1,
    borderColor: '#4CAF50',
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#fff',
  },
  joinedText: {
    color: '#4CAF50',
  },
});

export default EventCard;
