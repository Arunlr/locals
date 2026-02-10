import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Award } from 'lucide-react-native';
import { TrustLevel } from '@/types';
import colors from '@/constants/colors';

interface TrustBadgeProps {
  level: TrustLevel;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
}

const levelConfig = {
  bronze: { color: colors.trustBronze, label: 'Bronze' },
  silver: { color: colors.trustSilver, label: 'Silver' },
  gold: { color: colors.trustGold, label: 'Gold' },
  platinum: { color: '#A0AEC0', label: 'Platinum' },
};

const sizeConfig = {
  small: { icon: 14, font: 10, padding: 4 },
  medium: { icon: 18, font: 12, padding: 6 },
  large: { icon: 24, font: 14, padding: 8 },
};

export default function TrustBadge({ level, size = 'medium', showLabel = true }: TrustBadgeProps) {
  const config = levelConfig[level];
  const sizeValues = sizeConfig[size];

  return (
    <View style={[styles.container, { backgroundColor: `${config.color}20`, paddingHorizontal: sizeValues.padding * 1.5, paddingVertical: sizeValues.padding }]}>
      <Award size={sizeValues.icon} color={config.color} />
      {showLabel && (
        <Text style={[styles.label, { color: config.color, fontSize: sizeValues.font }]}>
          {config.label}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    gap: 4,
  },
  label: {
    fontWeight: '600' as const,
  },
});
