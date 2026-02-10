import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MapPin, Building2, Home, GraduationCap, School, Map, Check } from 'lucide-react-native';
import { useMutation } from '@tanstack/react-query';
import colors from '@/constants/colors';
import { useRequests } from '@/hooks/useRequests';
import { PlaceType, Priority } from '@/types';

const placeTypes: { type: PlaceType; icon: React.ElementType; label: string }[] = [
  { type: 'hotel', icon: Building2, label: 'Hotel' },
  { type: 'pg', icon: Home, label: 'PG' },
  { type: 'school', icon: School, label: 'School' },
  { type: 'college', icon: GraduationCap, label: 'College' },
  { type: 'area', icon: Map, label: 'Area' },
];

const priorities: { key: Priority; label: string; description: string }[] = [
  { key: 'safety', label: 'Safety', description: 'Security, lighting, neighborhood' },
  { key: 'cleanliness', label: 'Cleanliness', description: 'Hygiene, maintenance' },
  { key: 'noise', label: 'Noise Level', description: 'Traffic, construction, nightlife' },
  { key: 'connectivity', label: 'Connectivity', description: 'Transport, WiFi, amenities' },
];

export default function RequestScreen() {
  const router = useRouter();
  const { createRequest } = useRequests();
  
  const [city, setCity] = useState('');
  const [selectedType, setSelectedType] = useState<PlaceType | null>(null);
  const [placeName, setPlaceName] = useState('');
  const [address, setAddress] = useState('');
  const [selectedPriorities, setSelectedPriorities] = useState<Priority[]>([]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!city || !selectedType || !placeName || !address || selectedPriorities.length === 0) {
        throw new Error('Please fill in all fields');
      }
      return createRequest({
        city,
        placeType: selectedType,
        placeName,
        address,
        priorities: selectedPriorities,
      });
    },
    onSuccess: () => {
      Alert.alert(
        'Request Submitted!',
        'Your verification request has been submitted. A local will accept it soon.',
        [{ text: 'View Dashboard', onPress: () => router.push('/(tabs)/dashboard') }]
      );
    },
    onError: (error) => {
      Alert.alert('Error', error.message);
    },
  });

  const togglePriority = (priority: Priority) => {
    setSelectedPriorities(prev => 
      prev.includes(priority) 
        ? prev.filter(p => p !== priority)
        : [...prev, priority]
    );
  };

  const estimatedReward = selectedPriorities.length * 25 + 50;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Request Verification</Text>
          <Text style={styles.subtitle}>
            Tell us what you want verified and we will connect you with a trusted local.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>City</Text>
          <View style={styles.inputContainer}>
            <MapPin size={20} color={colors.textMuted} />
            <TextInput
              style={styles.input}
              placeholder="Enter city name"
              placeholderTextColor={colors.textMuted}
              value={city}
              onChangeText={setCity}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Place Type</Text>
          <View style={styles.placeTypesGrid}>
            {placeTypes.map(({ type, icon: Icon, label }) => (
              <Pressable
                key={type}
                style={[
                  styles.placeTypeCard,
                  selectedType === type && styles.placeTypeCardSelected,
                ]}
                onPress={() => setSelectedType(type)}
              >
                <Icon 
                  size={24} 
                  color={selectedType === type ? colors.surface : colors.primary} 
                />
                <Text style={[
                  styles.placeTypeLabel,
                  selectedType === type && styles.placeTypeLabelSelected,
                ]}>
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Place Name</Text>
          <TextInput
            style={styles.textInput}
            placeholder="e.g., Sunshine PG for Women"
            placeholderTextColor={colors.textMuted}
            value={placeName}
            onChangeText={setPlaceName}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Address</Text>
          <TextInput
            style={[styles.textInput, styles.addressInput]}
            placeholder="Enter full address or landmark"
            placeholderTextColor={colors.textMuted}
            value={address}
            onChangeText={setAddress}
            multiline
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What matters most to you?</Text>
          <Text style={styles.sectionSubtitle}>Select at least one priority</Text>
          
          {priorities.map(({ key, label, description }) => (
            <Pressable
              key={key}
              style={[
                styles.priorityCard,
                selectedPriorities.includes(key) && styles.priorityCardSelected,
              ]}
              onPress={() => togglePriority(key)}
            >
              <View style={styles.priorityContent}>
                <Text style={[
                  styles.priorityLabel,
                  selectedPriorities.includes(key) && styles.priorityLabelSelected,
                ]}>
                  {label}
                </Text>
                <Text style={styles.priorityDescription}>{description}</Text>
              </View>
              <View style={[
                styles.checkbox,
                selectedPriorities.includes(key) && styles.checkboxSelected,
              ]}>
                {selectedPriorities.includes(key) && (
                  <Check size={14} color={colors.surface} />
                )}
              </View>
            </Pressable>
          ))}
        </View>

        <View style={styles.estimateCard}>
          <Text style={styles.estimateLabel}>Estimated Reward for Local</Text>
          <Text style={styles.estimateValue}>{estimatedReward} credits</Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.submitButton,
            pressed && styles.submitButtonPressed,
            submitMutation.isPending && styles.submitButtonDisabled,
          ]}
          onPress={() => submitMutation.mutate()}
          disabled={submitMutation.isPending}
        >
          <Text style={styles.submitButtonText}>
            {submitMutation.isPending ? 'Submitting...' : 'Submit Request'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 28,
  },
  title: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 22,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 10,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 12,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    gap: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
  },
  textInput: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
  },
  addressInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  placeTypesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  placeTypeCard: {
    width: '31%',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    alignItems: 'center',
    gap: 8,
  },
  placeTypeCardSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  placeTypeLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.text,
  },
  placeTypeLabelSelected: {
    color: colors.surface,
  },
  priorityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 10,
  },
  priorityCardSelected: {
    borderColor: colors.primary,
    backgroundColor: `${colors.primary}08`,
  },
  priorityContent: {
    flex: 1,
  },
  priorityLabel: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 2,
  },
  priorityLabelSelected: {
    color: colors.primary,
  },
  priorityDescription: {
    fontSize: 12,
    color: colors.textMuted,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  estimateCard: {
    backgroundColor: `${colors.secondary}10`,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  estimateLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  estimateValue: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.secondary,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '700' as const,
  },
});
