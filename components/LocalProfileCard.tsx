import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { MapPin, CheckCircle2 } from 'lucide-react-native';
import { Local } from '@/types';
import colors from '@/constants/colors';
import TrustBadge from './TrustBadge';

interface LocalProfileCardProps {
  local: Local;
  compact?: boolean;
}

export default function LocalProfileCard({ local, compact = false }: LocalProfileCardProps) {
  if (compact) {
    return (
      <View style={styles.compactContainer}>
        <Image
          source={{ uri: local.avatar }}
          style={styles.compactAvatar}
          contentFit="cover"
        />
        <View style={styles.compactInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.compactName}>{local.name}</Text>
            <CheckCircle2 size={14} color={colors.primary} />
          </View>
          <View style={styles.compactMeta}>
            <TrustBadge level={local.trustLevel} size="small" />
            <Text style={styles.compactVerifications}>
              {local.completedVerifications} verifications
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: local.avatar }}
        style={styles.avatar}
        contentFit="cover"
      />
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{local.name}</Text>
          <CheckCircle2 size={16} color={colors.primary} />
        </View>
        <View style={styles.locationRow}>
          <MapPin size={14} color={colors.textMuted} />
          <Text style={styles.location}>{local.city}</Text>
        </View>
        <TrustBadge level={local.trustLevel} size="medium" />
        {local.bio && (
          <Text style={styles.bio} numberOfLines={2}>{local.bio}</Text>
        )}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{local.completedVerifications}</Text>
            <Text style={styles.statLabel}>Verifications</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statValue}>{local.credits}</Text>
            <Text style={styles.statLabel}>Credits</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginBottom: 12,
    alignSelf: 'center',
  },
  info: {
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  location: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  bio: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 18,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    width: '100%',
  },
  stat: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.borderLight,
  },
  compactContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 12,
    padding: 12,
    gap: 12,
  },
  compactAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  compactInfo: {
    flex: 1,
  },
  compactName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: colors.text,
  },
  compactMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  compactVerifications: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
