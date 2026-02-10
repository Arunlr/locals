import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Plus, Filter } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useRequests } from '@/hooks/useRequests';
import { RequestStatus } from '@/types';
import RequestCard from '@/components/RequestCard';

const filters: { key: RequestStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
];

export default function DashboardScreen() {
  const router = useRouter();
  const { getUserRequests } = useRequests();
  const [selectedFilter, setSelectedFilter] = useState<RequestStatus | 'all'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filteredRequests = selectedFilter === 'all' 
    ? getUserRequests 
    : getUserRequests.filter(r => r.status === selectedFilter);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleRequestPress = (requestId: string, status: RequestStatus) => {
    if (status === 'completed') {
      router.push(`/report/${requestId}`);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Requests</Text>
          <Text style={styles.subtitle}>{getUserRequests.length} verification requests</Text>
        </View>
        <Pressable 
          style={({ pressed }) => [styles.addButton, pressed && styles.addButtonPressed]}
          onPress={() => router.push('/(tabs)/request')}
        >
          <Plus size={20} color={colors.surface} />
        </Pressable>
      </View>

      <View style={styles.filtersContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersContent}
        >
          {filters.map(({ key, label }) => (
            <Pressable
              key={key}
              style={[
                styles.filterButton,
                selectedFilter === key && styles.filterButtonSelected,
              ]}
              onPress={() => setSelectedFilter(key)}
            >
              <Text style={[
                styles.filterButtonText,
                selectedFilter === key && styles.filterButtonTextSelected,
              ]}>
                {label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {filteredRequests.length === 0 ? (
          <View style={styles.emptyState}>
            <Filter size={48} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No requests found</Text>
            <Text style={styles.emptyText}>
              {selectedFilter === 'all' 
                ? "You have not submitted any verification requests yet."
                : `No ${selectedFilter.replace('_', ' ')} requests.`}
            </Text>
            <Pressable 
              style={({ pressed }) => [styles.emptyButton, pressed && styles.emptyButtonPressed]}
              onPress={() => router.push('/(tabs)/request')}
            >
              <Text style={styles.emptyButtonText}>Create Request</Text>
            </Pressable>
          </View>
        ) : (
          filteredRequests.map((request) => (
            <RequestCard
              key={request.id}
              request={request}
              onPress={() => handleRequestPress(request.id, request.status)}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '800' as const,
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 2,
  },
  addButton: {
    backgroundColor: colors.primary,
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addButtonPressed: {
    opacity: 0.9,
  },
  filtersContainer: {
    marginBottom: 8,
  },
  filtersContent: {
    paddingHorizontal: 24,
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  filterButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  filterButtonTextSelected: {
    color: colors.surface,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  emptyButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  emptyButtonPressed: {
    opacity: 0.9,
  },
  emptyButtonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '600' as const,
  },
});
