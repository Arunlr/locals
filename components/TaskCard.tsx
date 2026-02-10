import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MapPin, Building2, Home, GraduationCap, School, Map, Navigation, Coins } from 'lucide-react-native';
import { VerificationRequest, PlaceType } from '@/types';
import colors from '@/constants/colors';

interface TaskCardProps {
  task: VerificationRequest;
  onAccept?: () => void;
}

const placeTypeConfig: Record<PlaceType, { icon: React.ElementType; label: string }> = {
  hotel: { icon: Building2, label: 'Hotel' },
  pg: { icon: Home, label: 'PG' },
  school: { icon: School, label: 'School' },
  college: { icon: GraduationCap, label: 'College' },
  area: { icon: Map, label: 'Area' },
};

export default function TaskCard({ task, onAccept }: TaskCardProps) {
  const placeConfig = placeTypeConfig[task.placeType];
  const PlaceIcon = placeConfig.icon;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.placeTypeContainer}>
          <View style={styles.iconContainer}>
            <PlaceIcon size={20} color={colors.surface} />
          </View>
          <View>
            <Text style={styles.placeType}>{placeConfig.label}</Text>
            <Text style={styles.city}>{task.city}</Text>
          </View>
        </View>
        <View style={styles.rewardContainer}>
          <Coins size={16} color={colors.secondary} />
          <Text style={styles.reward}>{task.reward}</Text>
        </View>
      </View>
      
      <Text style={styles.placeName} numberOfLines={2}>{task.placeName}</Text>
      
      <View style={styles.addressRow}>
        <MapPin size={14} color={colors.textMuted} />
        <Text style={styles.address} numberOfLines={1}>{task.address}</Text>
      </View>

      <View style={styles.prioritiesContainer}>
        <Text style={styles.prioritiesLabel}>Verify:</Text>
        <View style={styles.priorities}>
          {task.priorities.map((priority) => (
            <View key={priority} style={styles.priorityTag}>
              <Text style={styles.priorityText}>{priority}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.footer}>
        {task.distance && (
          <View style={styles.distanceContainer}>
            <Navigation size={14} color={colors.textSecondary} />
            <Text style={styles.distance}>{task.distance} km away</Text>
          </View>
        )}
        <Pressable 
          style={({ pressed }) => [styles.acceptButton, pressed && styles.acceptButtonPressed]}
          onPress={onAccept}
        >
          <Text style={styles.acceptButtonText}>Accept Task</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  placeTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeType: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '600' as const,
  },
  city: {
    fontSize: 12,
    color: colors.textMuted,
  },
  rewardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${colors.secondary}15`,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  reward: {
    fontSize: 14,
    color: colors.secondary,
    fontWeight: '700' as const,
  },
  placeName: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 6,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  address: {
    fontSize: 13,
    color: colors.textSecondary,
    flex: 1,
  },
  prioritiesContainer: {
    marginBottom: 16,
  },
  prioritiesLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginBottom: 6,
  },
  priorities: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  priorityTag: {
    backgroundColor: `${colors.primary}10`,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '500' as const,
    textTransform: 'capitalize' as const,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  distanceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  distance: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  acceptButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  acceptButtonPressed: {
    opacity: 0.9,
  },
  acceptButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: '600' as const,
  },
});
