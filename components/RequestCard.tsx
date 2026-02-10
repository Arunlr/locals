import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { MapPin, Building2, Home, GraduationCap, School, Map } from 'lucide-react-native';
import { VerificationRequest, PlaceType } from '@/types';
import colors from '@/constants/colors';
import StatusBadge from './StatusBadge';

interface RequestCardProps {
  request: VerificationRequest;
  onPress?: () => void;
}

const placeTypeConfig: Record<PlaceType, { icon: React.ElementType; label: string }> = {
  hotel: { icon: Building2, label: 'Hotel' },
  pg: { icon: Home, label: 'PG' },
  school: { icon: School, label: 'School' },
  college: { icon: GraduationCap, label: 'College' },
  area: { icon: Map, label: 'Area' },
};

export default function RequestCard({ request, onPress }: RequestCardProps) {
  const placeConfig = placeTypeConfig[request.placeType];
  const PlaceIcon = placeConfig.icon;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <Pressable 
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
      onPress={onPress}
    >
      <View style={styles.header}>
        <View style={styles.placeTypeContainer}>
          <PlaceIcon size={16} color={colors.primary} />
          <Text style={styles.placeType}>{placeConfig.label}</Text>
        </View>
        <StatusBadge status={request.status} />
      </View>
      
      <Text style={styles.placeName} numberOfLines={1}>{request.placeName}</Text>
      
      <View style={styles.addressRow}>
        <MapPin size={14} color={colors.textMuted} />
        <Text style={styles.address} numberOfLines={1}>{request.address}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.priorities}>
          {request.priorities.slice(0, 2).map((priority) => (
            <View key={priority} style={styles.priorityTag}>
              <Text style={styles.priorityText}>{priority}</Text>
            </View>
          ))}
          {request.priorities.length > 2 && (
            <Text style={styles.morePriorities}>+{request.priorities.length - 2}</Text>
          )}
        </View>
        <Text style={styles.date}>{formatDate(request.createdAt)}</Text>
      </View>
    </Pressable>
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
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  placeTypeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  placeType: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600' as const,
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
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priorities: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  priorityTag: {
    backgroundColor: colors.surfaceSecondary,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  priorityText: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '500' as const,
    textTransform: 'capitalize' as const,
  },
  morePriorities: {
    fontSize: 11,
    color: colors.textMuted,
  },
  date: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
