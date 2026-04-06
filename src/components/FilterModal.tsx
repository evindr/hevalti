/**
 * FilterModal Component
 * Modal for creating and editing interaction filters
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Switch,
  Dimensions,
} from 'react-native';
import Slider from '@react-native-community/slider';
import {
  InteractionFilter,
  Gender,
  PREDEFINED_INTERESTS,
  PREDEFINED_SKILLS,
} from '../types';
import FilterService from '../services/FilterService';

interface FilterModalProps {
  visible: boolean;
  initialFilter?: InteractionFilter;
  userAge: number;
  onClose: () => void;
  onApply: (filter: InteractionFilter) => void;
}

export const FilterModal: React.FC<FilterModalProps> = ({
  visible,
  initialFilter,
  userAge,
  onClose,
  onApply,
}) => {
  const [minAge, setMinAge] = useState(userAge - 5);
  const [maxAge, setMaxAge] = useState(userAge + 5);
  const [maxDistance, setMaxDistance] = useState(50);
  const [selectedGenders, setSelectedGenders] = useState<Gender[]>([
    'male',
    'female',
    'non-binary',
  ]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [filterName, setFilterName] = useState('My Filter');

  const { width } = Dimensions.get('window');

  useEffect(() => {
    if (initialFilter) {
      setMinAge(initialFilter.ageFilter.minAge);
      setMaxAge(initialFilter.ageFilter.maxAge);
      setMaxDistance(initialFilter.distanceFilter.maxDistanceKm);
      setSelectedGenders(initialFilter.genderFilter.genders);
      setFilterName(initialFilter.name);
      if (initialFilter.interestFilter) {
        setSelectedInterests(initialFilter.interestFilter.selectedInterests);
      }
    }
  }, [initialFilter, visible]);

  const toggleGender = (gender: Gender) => {
    if (selectedGenders.includes(gender)) {
      setSelectedGenders(selectedGenders.filter((g) => g !== gender));
    } else {
      setSelectedGenders([...selectedGenders, gender]);
    }
  };

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter((i) => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleApply = () => {
    const newFilter: InteractionFilter = {
      id: initialFilter?.id || `filter-${Date.now()}`,
      name: filterName,
      ageFilter: { minAge, maxAge },
      distanceFilter: { maxDistanceKm: maxDistance },
      genderFilter: { genders: selectedGenders },
      interestFilter:
        selectedInterests.length > 0
          ? {
              selectedInterests,
              matchType: 'any',
            }
          : undefined,
      isActive: true,
      createdAt: initialFilter?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    onApply(newFilter);
  };

  const resetToDefaults = () => {
    setMinAge(Math.max(18, userAge - 5));
    setMaxAge(userAge + 5);
    setMaxDistance(50);
    setSelectedGenders(['male', 'female', 'non-binary']);
    setSelectedInterests([]);
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelButton}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Interaction Filter</Text>
          <TouchableOpacity onPress={handleApply}>
            <Text style={styles.applyButton}>Apply</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Age Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Age Range</Text>
            <View style={styles.ageContainer}>
              <Text style={styles.ageLabel}>
                {minAge} - {maxAge} years
              </Text>
            </View>

            <Text style={styles.sliderLabel}>Min Age: {minAge}</Text>
            <Slider
              style={styles.slider}
              minimumValue={18}
              maximumValue={Math.min(maxAge - 1, 80)}
              value={minAge}
              onValueChange={setMinAge}
              step={1}
            />

            <Text style={styles.sliderLabel}>Max Age: {maxAge}</Text>
            <Slider
              style={styles.slider}
              minimumValue={Math.max(minAge + 1, 19)}
              maximumValue={80}
              value={maxAge}
              onValueChange={setMaxAge}
              step={1}
            />

            <Text style={styles.hint}>
              Default: {userAge - 5} - {userAge + 5} (±5 years)
            </Text>
          </View>

          {/* Distance Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Max Distance</Text>
            <Text style={styles.distanceValue}>{maxDistance} km</Text>
            <Slider
              style={styles.slider}
              minimumValue={1}
              maximumValue={100}
              value={maxDistance}
              onValueChange={setMaxDistance}
              step={5}
            />
          </View>

          {/* Gender Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Gender Preferences</Text>
            {(['male', 'female', 'non-binary', 'prefer-not-to-say'] as Gender[]).map(
              (gender) => (
                <View key={gender} style={styles.checkboxRow}>
                  <TouchableOpacity
                    style={styles.checkbox}
                    onPress={() => toggleGender(gender)}
                  >
                    {selectedGenders.includes(gender) && (
                      <Text style={styles.checkmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                  <Text style={styles.checkboxLabel}>{gender}</Text>
                </View>
              )
            )}
          </View>

          {/* Interest Filter */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Interests (Optional)</Text>
            <Text style={styles.hint}>Select interests you want to match with</Text>
            <View style={styles.tagsContainer}>
              {PREDEFINED_INTERESTS.map((interest) => (
                <TouchableOpacity
                  key={interest}
                  style={[
                    styles.interestTag,
                    selectedInterests.includes(interest) && styles.interestTagSelected,
                  ]}
                  onPress={() => toggleInterest(interest)}
                >
                  <Text
                    style={[
                      styles.interestTagText,
                      selectedInterests.includes(interest) &&
                        styles.interestTagTextSelected,
                    ]}
                  >
                    {interest}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Reset Button */}
          <TouchableOpacity
            style={styles.resetButton}
            onPress={resetToDefaults}
          >
            <Text style={styles.resetButtonText}>Reset to Defaults</Text>
          </TouchableOpacity>

          <View style={{ height: 20 }} />
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: 40,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    overflow: 'hidden',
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
  cancelButton: {
    fontSize: 14,
    color: '#f44336',
    fontWeight: '600',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  applyButton: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  ageContainer: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  ageLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  sliderLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  slider: {
    width: '100%',
    height: 40,
    marginBottom: 12,
  },
  distanceValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 12,
    textAlign: 'center',
  },
  hint: {
    fontSize: 11,
    color: '#999',
    marginTop: 8,
    fontStyle: 'italic',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    paddingVertical: 6,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: '#2196F3',
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  checkmark: {
    color: '#2196F3',
    fontSize: 14,
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: 14,
    color: '#333',
    textTransform: 'capitalize',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestTag: {
    backgroundColor: '#f0f0f0',
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  interestTagSelected: {
    backgroundColor: '#E3F2FD',
    borderColor: '#2196F3',
  },
  interestTagText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  interestTagTextSelected: {
    color: '#2196F3',
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: '#f5f5f5',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  resetButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  contentBottomSpacing: {
    height: 20,
  },
});

export default FilterModal;
