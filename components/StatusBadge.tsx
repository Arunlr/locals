import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Clock, Loader, CheckCircle } from 'lucide-react-native';
import { RequestStatus } from '@/types';
import colors from '@/constants/colors';

interface StatusBadgeProps {
  status: RequestStatus;
}

const statusConfig = {
  pending: { 
    color: colors.statusPending, 
    label: 'Pending',
    Icon: Clock,
  },
  in_progress: { 
    color: colors.statusInProgress, 
    label: 'In Progress',
    Icon: Loader,
  },
  completed: { 
    color: colors.statusCompleted, 
    label: 'Completed',
    Icon: CheckCircle,
  },
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  const Icon = config.Icon;

  return (
    <View style={[styles.container, { backgroundColor: `${config.color}15` }]}>
      <Icon size={14} color={config.color} />
      <Text style={[styles.label, { color: config.color }]}>
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  label: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
});
