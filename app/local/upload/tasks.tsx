import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, RefreshControl, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Stack } from 'expo-router';
import { MapPin, Coins, LogOut, User } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
import { useRequests } from '@/hooks/useRequests';
import { Local, VerificationRequest, VerificationStatus } from '@/types';
import TaskCard from '@/components/TaskCard';
import TrustBadge from '@/components/TrustBadge';
import LocationVerification from '@/components/LocationVerification';

export default function LocalTasksScreen() {
  const router = useRouter();
  const { user, logout, isLocalMode } = useAuth();
  const { tasks, acceptTask } = useRequests();
  const [refreshing, setRefreshing] = useState(false);

  const local = user as Local | null;
  const [showVerification, setShowVerification] = useState(false);
  const [selectedTask, setSelectedTask] = useState<VerificationRequest | null>(null);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const handleAcceptTask = async (taskId: string) => {
    if (!local) return;
    
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    setSelectedTask(task);
    setShowVerification(true);
  };

  const handleVerificationComplete = async (status: VerificationStatus) => {
    if (!local || !selectedTask) return;

    setShowVerification(false);

    if (!status.isWithinRange) {
      Alert.alert(
        'Verification Failed',
        'You are too far from the task location. Please move closer to accept this task.',
        [{ text: 'OK' }]
      );
      setSelectedTask(null);
      return;
    }

    if (status.cameraPermission !== 'granted' || status.mediaPermission !== 'granted' || status.locationPermission !== 'granted') {
      Alert.alert(
        'Permissions Required',
        'Please grant all permissions (Camera, Media, Location) to accept verification tasks.',
        [{ text: 'OK' }]
      );
      setSelectedTask(null);
      return;
    }

    console.log('Verification passed, accepting task:', selectedTask.id);
    console.log('User location:', status.currentLocation);
    console.log('Distance from task:', status.distanceFromTask?.toFixed(2), 'km');

    await acceptTask(selectedTask.id, local.id);
    router.push(`/local/upload/${selectedTask.id}`);
    setSelectedTask(null);
  };

  const handleVerificationClose = () => {
    setShowVerification(false);
    setSelectedTask(null);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Log Out', 
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          }
        },
      ]
    );
  };

  if (!local || !isLocalMode) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.authRequired}>
          <Text style={styles.authTitle}>Login Required</Text>
          <Text style={styles.authText}>Please login as a local contributor to access tasks.</Text>
          <Pressable 
            style={({ pressed }) => [styles.loginButton, pressed && styles.loginButtonPressed]}
            onPress={() => router.replace('/local/login')}
          >
            <Text style={styles.loginButtonText}>Go to Login</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      
      <LocationVerification
        visible={showVerification}
        taskCoordinates={selectedTask?.coordinates}
        maxDistanceKm={5}
        onVerificationComplete={handleVerificationComplete}
        onClose={handleVerificationClose}
      />

      <View style={styles.header}>
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            <User size={20} color={colors.surface} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.profileName}>{local.name}</Text>
          </View>
          <Pressable onPress={handleLogout} style={styles.logoutButton}>
            <LogOut size={20} color={colors.textMuted} />
          </Pressable>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <TrustBadge level={local.trustLevel} size="small" />
          </View>
          <View style={styles.statCard}>
            <Coins size={18} color={colors.secondary} />
            <Text style={styles.statValue}>{local.credits}</Text>
            <Text style={styles.statLabel}>Credits</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{local.completedVerifications}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
        </View>
      </View>

      <View style={styles.tasksHeader}>
        <Text style={styles.tasksTitle}>Available Tasks</Text>
        <View style={styles.locationBadge}>
          <MapPin size={14} color={colors.primary} />
          <Text style={styles.locationText}>{local.city}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {tasks.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No tasks available</Text>
            <Text style={styles.emptyText}>
              There are no verification tasks in your area right now. Check back soon!
            </Text>
          </View>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onAccept={() => handleAcceptTask(task.id)}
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
  authRequired: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  authTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 8,
  },
  authText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  loginButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  loginButtonPressed: {
    opacity: 0.9,
  },
  loginButtonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  header: {
    backgroundColor: colors.primary,
    padding: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
    marginLeft: 12,
  },
  welcomeText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.surface,
  },
  logoutButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.surface,
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
  },
  tasksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  tasksTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: `${colors.primary}10`,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  locationText: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '500' as const,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 0,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
