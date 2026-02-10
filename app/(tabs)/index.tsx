import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin, Camera, ShieldCheck, ArrowRight, CheckCircle2 } from 'lucide-react-native';
import colors from '@/constants/colors';

const steps = [
  {
    icon: MapPin,
    title: 'Request Verification',
    description: 'Tell us the place you want verified before relocating.',
  },
  {
    icon: Camera,
    title: 'Local Visits & Documents',
    description: 'A verified local visits and captures real photos with GPS.',
  },
  {
    icon: ShieldCheck,
    title: 'Get Trusted Report',
    description: 'Receive a trust score and detailed insights within hours.',
  },
];

const features = [
  'Real photos with GPS & timestamp',
  'No anonymous text reviews',
  'Verified local contributors',
  'Trust score algorithm',
];

export default function LandingScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroSection}>
          <LinearGradient
            colors={[colors.primary, colors.primaryDark]}
            style={styles.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.heroContent}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>LOCALS.COM</Text>
              </View>
              <Text style={styles.heroTitle}>
                Moving to a new city shouldn&apos;t feel like gambling.
              </Text>
              <Text style={styles.heroSubtitle}>
                Get real, verified information about hotels, PGs, schools, and neighborhoods from trusted locals — before you move.
              </Text>
              <Pressable 
                style={({ pressed }) => [styles.ctaButton, pressed && styles.ctaButtonPressed]}
                onPress={() => router.push('/(tabs)/request')}
              >
                <Text style={styles.ctaButtonText}>Request Live Verification</Text>
                <ArrowRight size={20} color={colors.primary} />
              </Pressable>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.problemSection}>
          <Text style={styles.sectionLabel}>THE PROBLEM</Text>
          <Text style={styles.problemTitle}>
            Online reviews are broken.
          </Text>
          <Text style={styles.problemText}>
            Fake reviews, biased ratings, and outdated photos make it impossible to know the truth about a place before committing.
          </Text>
        </View>

        <View style={styles.howItWorksSection}>
          <Text style={styles.sectionLabel}>HOW IT WORKS</Text>
          <Text style={styles.sectionTitle}>Three simple steps</Text>
          
          {steps.map((step, index) => (
            <View key={index} style={styles.stepCard}>
              <View style={styles.stepIconContainer}>
                <step.icon size={24} color={colors.surface} />
              </View>
              <View style={styles.stepContent}>
                <Text style={styles.stepNumber}>Step {index + 1}</Text>
                <Text style={styles.stepTitle}>{step.title}</Text>
                <Text style={styles.stepDescription}>{step.description}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.featuresSection}>
          <Text style={styles.sectionLabel}>WHY LOCALS.COM</Text>
          <Text style={styles.sectionTitle}>Built for trust</Text>
          
          <View style={styles.featuresGrid}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <CheckCircle2 size={20} color={colors.success} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.localCTA}>
          <Text style={styles.localCTATitle}>Are you a local?</Text>
          <Text style={styles.localCTAText}>
            Help relocators make informed decisions and earn credits for your contributions.
          </Text>
          <Pressable 
            style={({ pressed }) => [styles.localButton, pressed && styles.localButtonPressed]}
            onPress={() => router.push('/local/login')}
          >
            <Text style={styles.localButtonText}>Become a Verified Local</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2024 LOCALS.COM</Text>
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
    paddingBottom: 40,
  },
  heroSection: {
    marginBottom: 32,
  },
  heroGradient: {
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroContent: {
    padding: 24,
    paddingTop: 16,
    paddingBottom: 40,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 20,
  },
  badgeText: {
    color: colors.surface,
    fontSize: 12,
    fontWeight: '700' as const,
    letterSpacing: 1,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: colors.surface,
    marginBottom: 16,
    lineHeight: 40,
  },
  heroSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 24,
    marginBottom: 28,
  },
  ctaButton: {
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  ctaButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  ctaButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  problemSection: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: colors.primary,
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  problemTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 12,
  },
  problemText: {
    fontSize: 15,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  howItWorksSection: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 20,
  },
  stepCard: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 14,
  },
  stepIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepContent: {
    flex: 1,
  },
  stepNumber: {
    fontSize: 11,
    fontWeight: '600' as const,
    color: colors.textMuted,
    marginBottom: 2,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 19,
  },
  featuresSection: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  featuresGrid: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureText: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '500' as const,
  },
  localCTA: {
    marginHorizontal: 24,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 32,
  },
  localCTATitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 8,
  },
  localCTAText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 20,
  },
  localButton: {
    backgroundColor: colors.text,
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
  localButtonPressed: {
    opacity: 0.9,
  },
  localButtonText: {
    color: colors.surface,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  footerText: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
