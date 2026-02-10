import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { MapPin, Clock, Shield, Sparkles, Volume2, Wifi } from 'lucide-react-native';
import colors from '@/constants/colors';
import { useRequests } from '@/hooks/useRequests';
import TrustScoreBadge from '@/components/TrustScoreBadge';
import LocalProfileCard from '@/components/LocalProfileCard';

const insightIcons = {
  safety: Shield,
  cleanliness: Sparkles,
  noise: Volume2,
  connectivity: Wifi,
};

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { getReportByRequestId, requests } = useRequests();

  const report = getReportByRequestId(id || '');
  const request = requests.find(r => r.id === id);

  if (!report || !request) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Report', headerShown: true }} />
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Report Not Found</Text>
          <Text style={styles.notFoundText}>
            This verification report is not available yet.
          </Text>
          <Pressable 
            style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>Go Back</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen 
        options={{ 
          title: 'Verification Report',
          headerShown: true,
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
        }} 
      />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.placeName}>{request.placeName}</Text>
          <View style={styles.addressRow}>
            <MapPin size={14} color={colors.textMuted} />
            <Text style={styles.address}>{request.address}</Text>
          </View>
          <View style={styles.timestampRow}>
            <Clock size={14} color={colors.textMuted} />
            <Text style={styles.timestamp}>
              Verified on {formatDate(report.generatedAt)}
            </Text>
          </View>
        </View>

        <View style={styles.trustScoreSection}>
          <Text style={styles.sectionLabel}>TRUST SCORE</Text>
          <TrustScoreBadge score={report.trustScore} size="large" />
        </View>

        <View style={styles.mediaSection}>
          <Text style={styles.sectionTitle}>Verification Photos</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mediaScroll}
          >
            {report.submission.mediaUrls.map((url, index) => (
              <Image
                key={index}
                source={{ uri: url }}
                style={styles.mediaImage}
                contentFit="cover"
              />
            ))}
          </ScrollView>
          <Text style={styles.mediaNote}>
            Photos captured with GPS verification at location
          </Text>
        </View>

        <View style={styles.insightsSection}>
          <Text style={styles.sectionTitle}>Key Insights</Text>
          {Object.entries(report.insights).map(([key, value]) => {
            const Icon = insightIcons[key as keyof typeof insightIcons];
            return (
              <View key={key} style={styles.insightCard}>
                <View style={styles.insightHeader}>
                  <View style={styles.insightIconContainer}>
                    <Icon size={18} color={colors.primary} />
                  </View>
                  <Text style={styles.insightTitle}>
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </Text>
                </View>
                <Text style={styles.insightText}>{value}</Text>
              </View>
            );
          })}
        </View>

        <View style={styles.ratingsSection}>
          <Text style={styles.sectionTitle}>Detailed Ratings</Text>
          <View style={styles.ratingsGrid}>
            {[
              { label: 'Safety', value: report.submission.checklist.safetyRating },
              { label: 'Cleanliness', value: report.submission.checklist.cleanlinessRating },
              { label: 'Noise (Lower is better)', value: 6 - report.submission.checklist.noiseLevel },
              { label: 'Connectivity', value: report.submission.checklist.connectivityRating },
            ].map((rating, index) => (
              <View key={index} style={styles.ratingItem}>
                <Text style={styles.ratingLabel}>{rating.label}</Text>
                <View style={styles.ratingBar}>
                  <View 
                    style={[
                      styles.ratingFill, 
                      { width: `${(rating.value / 5) * 100}%` }
                    ]} 
                  />
                </View>
                <Text style={styles.ratingValue}>{rating.value}/5</Text>
              </View>
            ))}
          </View>
        </View>

        {report.submission.checklist.notes && (
          <View style={styles.notesSection}>
            <Text style={styles.sectionTitle}>Local Notes</Text>
            <View style={styles.notesCard}>
              <Text style={styles.notesText}>{report.submission.checklist.notes}</Text>
            </View>
          </View>
        )}

        <View style={styles.localSection}>
          <Text style={styles.sectionTitle}>Verified By</Text>
          <LocalProfileCard local={report.local} />
        </View>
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
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 8,
  },
  notFoundText: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    marginBottom: 24,
  },
  backButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  backButtonPressed: {
    opacity: 0.9,
  },
  backButtonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  header: {
    marginBottom: 24,
  },
  placeName: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: colors.text,
    marginBottom: 8,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  address: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timestamp: {
    fontSize: 13,
    color: colors.textMuted,
  },
  trustScoreSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: colors.textMuted,
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  mediaSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 12,
  },
  mediaScroll: {
    gap: 12,
  },
  mediaImage: {
    width: 200,
    height: 150,
    borderRadius: 12,
  },
  mediaNote: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 8,
  },
  insightsSection: {
    marginBottom: 32,
  },
  insightCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  insightIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: `${colors.primary}10`,
    alignItems: 'center',
    justifyContent: 'center',
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
  },
  insightText: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
  ratingsSection: {
    marginBottom: 32,
  },
  ratingsGrid: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 16,
  },
  ratingItem: {
    gap: 6,
  },
  ratingLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  ratingBar: {
    height: 8,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 4,
    overflow: 'hidden',
  },
  ratingFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  ratingValue: {
    fontSize: 12,
    color: colors.textMuted,
    textAlign: 'right',
  },
  notesSection: {
    marginBottom: 32,
  },
  notesCard: {
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 12,
    padding: 16,
  },
  notesText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 22,
  },
  localSection: {
    marginBottom: 16,
  },
});
