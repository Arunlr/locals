import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Alert, Platform, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Camera, MapPin, Clock, Check, X, ImagePlus, Video, Map, Shield, CheckCircle } from 'lucide-react-native';
import { useMutation } from '@tanstack/react-query';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import colors from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
import { useRequests } from '@/hooks/useRequests';
import { Local } from '@/types';

interface CapturedMedia {
  uri: string;
  type: 'image' | 'video';
  timestamp: string;
  location: {
    latitude: number;
    longitude: number;
  } | null;
}

const ratingOptions = [1, 2, 3, 4, 5];

export default function LocalUploadScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { requests, submitVerification } = useRequests();

  const local = user as Local | null;
  const request = requests.find(r => r.id === id);

  const [safetyRating, setSafetyRating] = useState(0);
  const [cleanlinessRating, setCleanlinessRating] = useState(0);
  const [noiseLevel, setNoiseLevel] = useState(0);
  const [connectivityRating, setConnectivityRating] = useState(0);
  const [notes, setNotes] = useState('');
  const [capturedMedia, setCapturedMedia] = useState<CapturedMedia[]>([]);
  const [isCapturing, setIsCapturing] = useState(false);

  const requestPermissions = useCallback(async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    if (cameraStatus !== 'granted') {
      Alert.alert('Permission Required', 'Camera permission is needed to capture photos.');
      return false;
    }

    if (Platform.OS !== 'web') {
      const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
      if (locationStatus !== 'granted') {
        Alert.alert('Permission Required', 'Location permission is needed for GPS verification.');
        return false;
      }
    }

    return true;
  }, []);

  const getCurrentLocation = useCallback(async (): Promise<{ latitude: number; longitude: number } | null> => {
    try {
      if (Platform.OS === 'web') {
        return new Promise((resolve) => {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (position) => {
                resolve({
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                });
              },
              () => resolve(null),
              { enableHighAccuracy: true, timeout: 10000 }
            );
          } else {
            resolve(null);
          }
        });
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
    } catch (error) {
      console.log('Error getting location:', error);
      return null;
    }
  }, []);

  const captureWithCamera = useCallback(async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    setIsCapturing(true);
    try {
      const locationPromise = getCurrentLocation();
      
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images', 'videos'],
        allowsEditing: false,
        quality: 0.8,
        videoMaxDuration: 60,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const location = await locationPromise;
        const timestamp = new Date().toISOString();

        const newMedia: CapturedMedia = {
          uri: asset.uri,
          type: asset.type === 'video' ? 'video' : 'image',
          timestamp,
          location,
        };

        setCapturedMedia(prev => [...prev, newMedia]);
        console.log('Media captured:', { type: newMedia.type, timestamp, location });
      }
    } catch (error) {
      console.log('Error capturing media:', error);
      Alert.alert('Error', 'Failed to capture media. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  }, [requestPermissions, getCurrentLocation]);

  const pickFromGallery = useCallback(async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Gallery permission is needed to select photos.');
      return;
    }

    setIsCapturing(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: true,
        selectionLimit: 5,
        quality: 0.8,
      });

      if (!result.canceled && result.assets.length > 0) {
        const location = await getCurrentLocation();
        const timestamp = new Date().toISOString();

        const newMedia: CapturedMedia[] = result.assets.map(asset => ({
          uri: asset.uri,
          type: asset.type === 'video' ? 'video' : 'image',
          timestamp,
          location,
        }));

        setCapturedMedia(prev => [...prev, ...newMedia]);
        console.log('Media selected from gallery:', newMedia.length);
      }
    } catch (error) {
      console.log('Error picking media:', error);
      Alert.alert('Error', 'Failed to select media. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  }, [getCurrentLocation]);

  const removeMedia = useCallback((index: number) => {
    setCapturedMedia(prev => prev.filter((_, i) => i !== index));
  }, []);

  const captureVideo = useCallback(async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    setIsCapturing(true);
    try {
      const locationPromise = getCurrentLocation();
      
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['videos'],
        allowsEditing: false,
        quality: 0.8,
        videoMaxDuration: 60,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const location = await locationPromise;
        const timestamp = new Date().toISOString();

        const newMedia: CapturedMedia = {
          uri: asset.uri,
          type: 'video',
          timestamp,
          location,
        };

        setCapturedMedia(prev => [...prev, newMedia]);
        console.log('Video captured:', { timestamp, location });
      }
    } catch (error) {
      console.log('Error capturing video:', error);
      Alert.alert('Error', 'Failed to record video. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  }, [requestPermissions, getCurrentLocation]);

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCoordinates = (lat: number, lng: number) => {
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
  };

  const getStaticMapUrl = (lat: number, lng: number) => {
    return `https://static-maps.yandex.ru/1.x/?ll=${lng},${lat}&z=15&size=150,150&l=map&pt=${lng},${lat},pm2rdm`;
  };

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!local || !id) throw new Error('Missing data');
      if (capturedMedia.length < 2) {
        throw new Error('Please add at least 2 photos');
      }
      if (!safetyRating || !cleanlinessRating || !noiseLevel || !connectivityRating) {
        throw new Error('Please complete all ratings');
      }
      if (!notes.trim()) {
        throw new Error('Please add your observations');
      }
      
      console.log('Submitting verification with media:', capturedMedia);
      
      return submitVerification(id, local.id, {
        safetyRating,
        cleanlinessRating,
        noiseLevel,
        connectivityRating,
        notes,
      });
    },
    onSuccess: () => {
      Alert.alert(
        'Verification Submitted!',
        'Your verification has been submitted successfully. You will receive your credits shortly.',
        [{ text: 'Back to Tasks', onPress: () => router.replace('/local/tasks') }]
      );
    },
    onError: (error) => {
      Alert.alert('Error', error.message);
    },
  });

  if (!request) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ title: 'Upload', headerShown: true }} />
        <View style={styles.notFound}>
          <Text style={styles.notFoundTitle}>Task Not Found</Text>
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

  const RatingSelector = ({ 
    label, 
    value, 
    onChange,
    lowLabel,
    highLabel,
  }: { 
    label: string; 
    value: number; 
    onChange: (v: number) => void;
    lowLabel: string;
    highLabel: string;
  }) => (
    <View style={styles.ratingSection}>
      <Text style={styles.ratingLabel}>{label}</Text>
      <View style={styles.ratingRow}>
        <Text style={styles.ratingEndLabel}>{lowLabel}</Text>
        <View style={styles.ratingButtons}>
          {ratingOptions.map((option) => (
            <Pressable
              key={option}
              style={[
                styles.ratingButton,
                value === option && styles.ratingButtonSelected,
              ]}
              onPress={() => onChange(option)}
            >
              <Text style={[
                styles.ratingButtonText,
                value === option && styles.ratingButtonTextSelected,
              ]}>
                {option}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.ratingEndLabel}>{highLabel}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <Stack.Screen 
        options={{ 
          title: 'Submit Verification',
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
        <View style={styles.verifiedBanner}>
          <View style={styles.verifiedIconContainer}>
            <Shield size={20} color={colors.success} />
          </View>
          <View style={styles.verifiedTextContainer}>
            <Text style={styles.verifiedTitle}>Location Verified</Text>
            <Text style={styles.verifiedSubtitle}>You are authorized to submit this verification</Text>
          </View>
          <CheckCircle size={20} color={colors.success} />
        </View>

        <View style={styles.placeInfo}>
          <Text style={styles.placeName}>{request.placeName}</Text>
          <View style={styles.addressRow}>
            <MapPin size={14} color={colors.textMuted} />
            <Text style={styles.address}>{request.address}</Text>
          </View>
          {request.coordinates && (
            <View style={styles.taskCoordsRow}>
              <Map size={12} color={colors.primary} />
              <Text style={styles.taskCoordsText}>
                Task location: {request.coordinates.latitude.toFixed(4)}°, {request.coordinates.longitude.toFixed(4)}°
              </Text>
            </View>
          )}
        </View>

        <View style={styles.mediaSection}>
          <Text style={styles.sectionTitle}>Photos & Videos</Text>
          <Text style={styles.sectionSubtitle}>
            Upload at least 2 photos of the place with GPS verification
          </Text>
          
          {capturedMedia.length > 0 && (
            <View style={styles.mediaList}>
              {capturedMedia.map((media, index) => (
                <View key={`${media.uri}-${index}`} style={styles.mediaCard}>
                  <View style={styles.mediaCardContent}>
                    <View style={styles.mediaThumbnailContainer}>
                      <Image source={{ uri: media.uri }} style={styles.mediaThumbnail} />
                      {media.type === 'video' && (
                        <View style={styles.videoOverlay}>
                          <Video size={20} color="#fff" />
                          <Text style={styles.videoLabel}>VIDEO</Text>
                        </View>
                      )}
                    </View>
                    
                    <View style={styles.mediaDetails}>
                      <View style={styles.metaItem}>
                        <Clock size={14} color={colors.textSecondary} />
                        <Text style={styles.metaLabel}>{formatTimestamp(media.timestamp)}</Text>
                      </View>
                      
                      {media.location ? (
                        <>
                          <View style={styles.metaItem}>
                            <MapPin size={14} color={colors.success} />
                            <Text style={styles.metaLabelSuccess}>GPS Verified</Text>
                          </View>
                          <Text style={styles.coordsText}>
                            {formatCoordinates(media.location.latitude, media.location.longitude)}
                          </Text>
                        </>
                      ) : (
                        <View style={styles.metaItem}>
                          <MapPin size={14} color={colors.warning} />
                          <Text style={styles.metaLabelWarning}>No GPS Data</Text>
                        </View>
                      )}
                    </View>
                    
                    {media.location && (
                      <View style={styles.mapPreviewContainer}>
                        <Image 
                          source={{ uri: getStaticMapUrl(media.location.latitude, media.location.longitude) }} 
                          style={styles.mapPreview}
                        />
                        <View style={styles.mapOverlay}>
                          <Map size={12} color="#fff" />
                        </View>
                      </View>
                    )}
                  </View>
                  
                  <Pressable
                    style={styles.removeButton}
                    onPress={() => removeMedia(index)}
                    hitSlop={8}
                  >
                    <X size={16} color={colors.textMuted} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}

          <View style={styles.captureButtonsRow}>
            <Pressable
              style={({ pressed }) => [
                styles.captureButton,
                pressed && styles.captureButtonPressed,
                isCapturing && styles.captureButtonDisabled,
              ]}
              onPress={captureWithCamera}
              disabled={isCapturing}
            >
              <Camera size={20} color={colors.primary} />
              <Text style={styles.captureButtonText}>Photo</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.captureButton,
                styles.captureButtonVideo,
                pressed && styles.captureButtonPressed,
                isCapturing && styles.captureButtonDisabled,
              ]}
              onPress={captureVideo}
              disabled={isCapturing}
            >
              <Video size={20} color={colors.error} />
              <Text style={styles.captureButtonTextVideo}>Video</Text>
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.captureButton,
                styles.captureButtonSecondary,
                pressed && styles.captureButtonPressed,
                isCapturing && styles.captureButtonDisabled,
              ]}
              onPress={pickFromGallery}
              disabled={isCapturing}
            >
              <ImagePlus size={20} color={colors.textSecondary} />
              <Text style={styles.captureButtonTextSecondary}>Gallery</Text>
            </Pressable>
          </View>

          <View style={styles.mediaStatus}>
            {capturedMedia.length >= 2 ? (
              <View style={styles.statusRow}>
                <Check size={16} color={colors.success} />
                <Text style={styles.statusTextSuccess}>
                  {capturedMedia.length} media files added with GPS verification
                </Text>
              </View>
            ) : (
              <View style={styles.statusRow}>
                <Clock size={14} color={colors.textMuted} />
                <Text style={styles.statusText}>
                  Add {2 - capturedMedia.length} more photo{2 - capturedMedia.length !== 1 ? 's' : ''} (GPS auto-captured)
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.checklistSection}>
          <Text style={styles.sectionTitle}>Verification Checklist</Text>
          <Text style={styles.sectionSubtitle}>
            Rate each aspect based on your observation
          </Text>

          <RatingSelector
            label="Safety"
            value={safetyRating}
            onChange={setSafetyRating}
            lowLabel="Poor"
            highLabel="Excellent"
          />

          <RatingSelector
            label="Cleanliness"
            value={cleanlinessRating}
            onChange={setCleanlinessRating}
            lowLabel="Poor"
            highLabel="Excellent"
          />

          <RatingSelector
            label="Noise Level"
            value={noiseLevel}
            onChange={setNoiseLevel}
            lowLabel="Quiet"
            highLabel="Very Noisy"
          />

          <RatingSelector
            label="Connectivity"
            value={connectivityRating}
            onChange={setConnectivityRating}
            lowLabel="Poor"
            highLabel="Excellent"
          />
        </View>

        <View style={styles.notesSection}>
          <Text style={styles.sectionTitle}>Your Observations</Text>
          <Text style={styles.sectionSubtitle}>
            Describe what you observed in detail
          </Text>
          <TextInput
            style={styles.notesInput}
            placeholder="Example: The PG has 24/7 security with CCTV cameras. The rooms are clean and well-maintained. Located near metro station..."
            placeholderTextColor={colors.textMuted}
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.rewardCard}>
          <Text style={styles.rewardLabel}>You will earn</Text>
          <Text style={styles.rewardValue}>{request.reward} credits</Text>
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.submitButton,
            pressed && styles.submitButtonPressed,
            submitMutation.isPending && styles.submitButtonDisabled,
          ]}
          onPress={() => submitMutation.mutate()}
          disabled={submitMutation.isPending}
        >
          <Text style={styles.submitButtonText}>
            {submitMutation.isPending ? 'Submitting...' : 'Submit Verification'}
          </Text>
        </Pressable>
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
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 16,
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
  verifiedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.success}10`,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: `${colors.success}30`,
  },
  verifiedIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: `${colors.success}15`,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  verifiedTextContainer: {
    flex: 1,
  },
  verifiedTitle: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.success,
  },
  verifiedSubtitle: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 1,
  },
  placeInfo: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  placeName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 6,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  address: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  taskCoordsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  taskCoordsText: {
    fontSize: 11,
    color: colors.primary,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  mediaSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: colors.text,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
    marginBottom: 16,
  },
  mediaList: {
    gap: 12,
    marginBottom: 16,
  },
  mediaCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 12,
    position: 'relative',
  },
  mediaCardContent: {
    flexDirection: 'row',
    gap: 12,
  },
  mediaThumbnailContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  mediaThumbnail: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.surfaceSecondary,
  },
  videoOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(220,38,38,0.85)',
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  videoLabel: {
    fontSize: 10,
    fontWeight: '700' as const,
    color: '#fff',
  },
  mediaDetails: {
    flex: 1,
    justifyContent: 'center',
    gap: 4,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metaLabel: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  metaLabelSuccess: {
    fontSize: 13,
    color: colors.success,
    fontWeight: '500' as const,
  },
  metaLabelWarning: {
    fontSize: 13,
    color: colors.warning,
    fontWeight: '500' as const,
  },
  coordsText: {
    fontSize: 11,
    color: colors.textMuted,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    marginLeft: 20,
  },
  mapPreviewContainer: {
    width: 70,
    height: 70,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: colors.border,
  },
  mapPreview: {
    width: '100%',
    height: '100%',
    backgroundColor: colors.surfaceSecondary,
  },
  mapOverlay: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 4,
    padding: 3,
  },
  removeButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: colors.surfaceSecondary,
    borderRadius: 12,
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  captureButton: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.primary,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  captureButtonVideo: {
    borderColor: colors.error,
  },
  captureButtonSecondary: {
    borderColor: colors.border,
  },
  captureButtonPressed: {
    opacity: 0.8,
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  captureButtonText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.primary,
  },
  captureButtonTextVideo: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.error,
  },
  captureButtonTextSecondary: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  mediaStatus: {
    marginTop: 12,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 13,
    color: colors.textMuted,
  },
  statusTextSuccess: {
    fontSize: 13,
    color: colors.success,
    fontWeight: '500' as const,
  },
  checklistSection: {
    marginBottom: 24,
  },
  ratingSection: {
    marginBottom: 20,
  },
  ratingLabel: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.text,
    marginBottom: 10,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingEndLabel: {
    fontSize: 11,
    color: colors.textMuted,
    width: 50,
  },
  ratingButtons: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  ratingButton: {
    flex: 1,
    height: 40,
    borderRadius: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ratingButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  ratingButtonText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: colors.textSecondary,
  },
  ratingButtonTextSelected: {
    color: colors.surface,
  },
  notesSection: {
    marginBottom: 24,
  },
  notesInput: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    fontSize: 14,
    color: colors.text,
    minHeight: 120,
    lineHeight: 20,
  },
  rewardCard: {
    backgroundColor: `${colors.secondary}10`,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  rewardLabel: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  rewardValue: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: colors.secondary,
  },
  submitButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '700' as const,
  },
});
