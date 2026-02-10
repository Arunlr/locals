import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Shield, ShieldCheck, ShieldAlert } from 'lucide-react-native';
import { TrustScore } from '@/types';
import colors from '@/constants/colors';

interface TrustScoreBadgeProps {
  score: TrustScore;
  size?: 'small' | 'large';
}

const scoreConfig = {
  high: { 
    color: colors.scoreHigh, 
    label: 'High Trust',
    Icon: ShieldCheck,
  },
  medium: { 
    color: colors.scoreMedium, 
    label: 'Medium Trust',
    Icon: Shield,
  },
  low: { 
    color: colors.scoreLow, 
    label: 'Low Trust',
    Icon: ShieldAlert,
  },
};

export default function TrustScoreBadge({ score, size = 'small' }: TrustScoreBadgeProps) {
  const config = scoreConfig[score];
  const Icon = config.Icon;
  const isLarge = size === 'large';

  return (
    <View style={[
      styles.container, 
      { backgroundColor: `${config.color}15` },
      isLarge && styles.containerLarge
    ]}>
      <Icon size={isLarge ? 24 : 16} color={config.color} />
      <Text style={[
        styles.label, 
        { color: config.color },
        isLarge && styles.labelLarge
      ]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  containerLarge: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '600' as const,
  },
  labelLarge: {
    fontSize: 18,
    fontWeight: '700' as const,
  },
});
