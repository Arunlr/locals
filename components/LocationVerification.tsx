import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, Pressable, Platform, ActivityIndicator, Modal } from 'react-native';
import { Camera, MapPin, Image as ImageIcon, Shield, CheckCircle, XCircle, AlertTriangle } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import colors from '@/constants/colors';
import { VerificationStatus } from '@/types';

interface LocationVerificationProps {
  visible: boolean;
  taskCoordinates?: { latitude: number; longitude: number };
  maxDistanceKm?: number;
  onVerificationComplete: (status: VerificationStatus) => void;
  onClose: () => void;
}

const getDistanceFromLatLonInKm = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371;
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

const deg2rad = (deg: number): number => {
  return deg * (Math.PI / 180);
};

export default function LocationVerification({
  visible,
  taskCoordinates,
  maxDistanceKm = 2,
  onVerificationComplete,
  onClose,
}: LocationVerificationProps) {
  const [status, setStatus] = useState<VerificationStatus>({
    cameraPermission: 'pending',
    mediaPermission: 'pending',
    locationPermission: 'pending',
    locationVerified: false,
    currentLocation: null,
    distanceFromTask: null,
    isWithinRange: false,
  });
  const [isVerifying, setIsVerifying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const requestCameraPermission = useCallback(async () => {
    console.log('Requesting camera permission...');
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const granted = cameraStatus === 'granted';
    setStatus(prev => ({
      ...prev,
      cameraPermission: granted ? 'granted' : 'denied',
    }));
    console.log('Camera permission:', cameraStatus);
    return granted;
  }, []);

  const requestMediaPermission = useCallback(async () => {
    console.log('Requesting media library permission...');
    const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    const granted = mediaStatus === 'granted';
    setStatus(prev => ({
      ...prev,
      mediaPermission: granted ? 'granted' : 'denied',
    }));
    console.log('Media permission:', mediaStatus);
    return granted;
  }, []);

  const requestLocationPermission = useCallback(async () => {
    console.log('Requesting location permission...');
    if (Platform.OS === 'web') {
      return new Promise<boolean>((resolve) => {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            () => {
              setStatus(prev => ({ ...prev, locationPermission: 'granted' }));
              resolve(true);
            },
            () => {
              setStatus(prev => ({ ...prev, locationPermission: 'denied' }));
              resolve(false);
            },
            { enableHighAccuracy: true, timeout: 10000 }
          );
        } else {
          setStatus(prev => ({ ...prev, locationPermission: 'denied' }));
          resolve(false);
        }
      });
    }

    const { status: locationStatus } = await Location.requestForegroundPermissionsAsync();
    const granted = locationStatus === 'granted';
    setStatus(prev => ({
      ...prev,
      locationPermission: granted ? 'granted' : 'denied',
    }));
    console.log('Location permission:', locationStatus);
    return granted;
  }, []);

  const getCurrentLocation = useCallback(async (): Promise<{ latitude: number; longitude: number } | null> => {
    try {
      console.log('Getting current location...');
      if (Platform.OS === 'web') {
        return new Promise((resolve) => {
          if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
              (position) => {
                const loc = {
                  latitude: position.coords.latitude,
                  longitude: position.coords.longitude,
                };
                console.log('Web location:', loc);
                resolve(loc);
              },
              (error) => {
                console.log('Web location error:', error);
                resolve(null);
              },
              { enableHighAccuracy: true, timeout: 15000 }
            );
          } else {
            resolve(null);
          }
        });
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const loc = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };
      console.log('Native location:', loc);
      return loc;
    } catch (error) {
      console.log('Error getting location:', error);
      return null;
    }
  }, []);

  const verifyLocation = useCallback(async () => {
    setIsVerifying(true);
    setCurrentStep(1);

    const cameraGranted = await requestCameraPermission();
    setCurrentStep(2);
    await new Promise(r => setTimeout(r, 300));

    const mediaGranted = await requestMediaPermission();
    setCurrentStep(3);
    await new Promise(r => setTimeout(r, 300));

    const locationGranted = await requestLocationPermission();
    setCurrentStep(4);

    if (!locationGranted) {
      setIsVerifying(false);
      const finalStatus: VerificationStatus = {
        cameraPermission: cameraGranted ? 'granted' : 'denied',
        mediaPermission: mediaGranted ? 'granted' : 'denied',
        locationPermission: 'denied',
        locationVerified: false,
        currentLocation: null,
        distanceFromTask: null,
        isWithinRange: false,
      };
      setStatus(finalStatus);
      return;
    }

    const currentLocation = await getCurrentLocation();
    
    if (!currentLocation) {
      setIsVerifying(false);
      const finalStatus: VerificationStatus = {
        cameraPermission: cameraGranted ? 'granted' : 'denied',
        mediaPermission: mediaGranted ? 'granted' : 'denied',
        locationPermission: 'granted',
        locationVerified: false,
        currentLocation: null,
        distanceFromTask: null,
        isWithinRange: false,
      };
      setStatus(finalStatus);
      return;
    }

    let distanceFromTask: number | null = null;
    let isWithinRange = true;

    if (taskCoordinates) {
      distanceFromTask = getDistanceFromLatLonInKm(
        currentLocation.latitude,
        currentLocation.longitude,
        taskCoordinates.latitude,
        taskCoordinates.longitude
      );
      isWithinRange = distanceFromTask <= maxDistanceKm;
      console.log('Distance from task:', distanceFromTask.toFixed(2), 'km, Within range:', isWithinRange);
    }

    const finalStatus: VerificationStatus = {
      cameraPermission: cameraGranted ? 'granted' : 'denied',
      mediaPermission: mediaGranted ? 'granted' : 'denied',
      locationPermission: 'granted',
      locationVerified: true,
      currentLocation,
      distanceFromTask,
      isWithinRange,
    };

    setStatus(finalStatus);
    setIsVerifying(false);
    setCurrentStep(5);
  }, [requestCameraPermission, requestMediaPermission, requestLocationPermission, getCurrentLocation, taskCoordinates, maxDistanceKm]);

  useEffect(() => {
    if (visible) {
      setStatus({
        cameraPermission: 'pending',
        mediaPermission: 'pending',
        locationPermission: 'pending',
        locationVerified: false,
        currentLocation: null,
        distanceFromTask: null,
        isWithinRange: false,
      });
      setCurrentStep(0);
      setIsVerifying(false);
    }
  }, [visible]);

  const handleProceed = () => {
    onVerificationComplete(status);
  };

  const allPermissionsGranted = 
    status.cameraPermission === 'granted' && 
    status.mediaPermission === 'granted' && 
    status.locationPermission === 'granted';

  const canProceed = allPermissionsGranted && status.locationVerified && status.isWithinRange;

  const getPermissionIcon = (permissionStatus: 'pending' | 'granted' | 'denied') => {
    switch (permissionStatus) {
      case 'granted':
        return <CheckCircle size={20} color={colors.success} />;
      case 'denied':
        return <XCircle size={20} color={colors.error} />;
      default:
        return <View style={styles.pendingIcon} />;
    }
  };

  const steps = [
    { label: 'Camera Access', icon: Camera, permission: status.cameraPermission },
    { label: 'Media Library', icon: ImageIcon, permission: status.mediaPermission },
    { label: 'Location Access', icon: MapPin, permission: status.locationPermission },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Shield size={32} color={colors.primary} />
          <Text style={styles.title}>Verify Your Location</Text>
          <Text style={styles.subtitle}>
            We need to verify you are at the task location to prevent fake submissions
          </Text>
        </View>

        <View style={styles.permissionsList}>
          {steps.map((step, index) => {
            const IconComponent = step.icon;
            const isActive = currentStep === index + 1;
            const isCompleted = currentStep > index + 1 || step.permission !== 'pending';
            
            return (
              <View 
                key={step.label} 
                style={[
                  styles.permissionItem,
                  isActive && styles.permissionItemActive,
                ]}
              >
                <View style={[
                  styles.permissionIconContainer,
                  step.permission === 'granted' && styles.permissionIconGranted,
                  step.permission === 'denied' && styles.permissionIconDenied,
                ]}>
                  <IconComponent 
                    size={20} 
                    color={
                      step.permission === 'granted' ? colors.success :
                      step.permission === 'denied' ? colors.error :
                      colors.textSecondary
                    } 
                  />
                </View>
                <Text style={[
                  styles.permissionLabel,
                  isCompleted && styles.permissionLabelCompleted,
                ]}>
                  {step.label}
                </Text>
                <View style={styles.permissionStatus}>
                  {isActive && isVerifying ? (
                    <ActivityIndicator size="small" color={colors.primary} />
                  ) : (
                    getPermissionIcon(step.permission)
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {status.locationVerified && (
          <View style={styles.locationResult}>
            {status.isWithinRange ? (
              <View style={styles.successCard}>
                <CheckCircle size={24} color={colors.success} />
                <View style={styles.resultTextContainer}>
                  <Text style={styles.successTitle}>Location Verified!</Text>
                  <Text style={styles.successText}>
                    {status.distanceFromTask !== null 
                      ? `You are ${status.distanceFromTask.toFixed(1)} km from the task location`
                      : 'Your location has been verified'}
                  </Text>
                </View>
              </View>
            ) : (
              <View style={styles.errorCard}>
                <AlertTriangle size={24} color={colors.error} />
                <View style={styles.resultTextContainer}>
                  <Text style={styles.errorTitle}>Too Far From Location</Text>
                  <Text style={styles.errorText}>
                    You are {status.distanceFromTask?.toFixed(1)} km away. 
                    Please be within {maxDistanceKm} km of the task location.
                  </Text>
                </View>
              </View>
            )}

            {status.currentLocation && (
              <View style={styles.coordsCard}>
                <MapPin size={16} color={colors.textSecondary} />
                <Text style={styles.coordsText}>
                  {status.currentLocation.latitude.toFixed(6)}°, {status.currentLocation.longitude.toFixed(6)}°
                </Text>
              </View>
            )}
          </View>
        )}

        {!allPermissionsGranted && currentStep >= 4 && (
          <View style={styles.warningCard}>
            <AlertTriangle size={20} color={colors.warning} />
            <Text style={styles.warningText}>
              Some permissions were denied. Please grant all permissions to proceed with verification.
            </Text>
          </View>
        )}

        <View style={styles.actions}>
          {currentStep === 0 ? (
            <Pressable
              style={({ pressed }) => [styles.verifyButton, pressed && styles.verifyButtonPressed]}
              onPress={verifyLocation}
            >
              <Shield size={20} color="#fff" />
              <Text style={styles.verifyButtonText}>Start Verification</Text>
            </Pressable>
          ) : isVerifying ? (
            <View style={styles.verifyingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.verifyingText}>Verifying your location...</Text>
            </View>
          ) : canProceed ? (
            <Pressable
              style={({ pressed }) => [styles.proceedButton, pressed && styles.proceedButtonPressed]}
              onPress={handleProceed}
            >
              <CheckCircle size={20} color="#fff" />
              <Text style={styles.proceedButtonText}>Proceed to Task</Text>
            </Pressable>
          ) : (
            <Pressable
              style={({ pressed }) => [styles.retryButton, pressed && styles.retryButtonPressed]}
              onPress={verifyLocation}
            >
              <Text style={styles.retryButtonText}>Retry Verification</Text>
            </Pressable>
          )}

          <Pressable
            style={({ pressed }) => [styles.cancelButton, pressed && styles.cancelButtonPressed]}
            onPress={onClose}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: colors.text,
    marginTop: 16,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
  permissionsList: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 8,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },
  permissionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
  },
  permissionItemActive: {
    backgroundColor: `${colors.primary}10`,
  },
  permissionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  permissionIconGranted: {
    backgroundColor: `${colors.success}15`,
  },
  permissionIconDenied: {
    backgroundColor: `${colors.error}15`,
  },
  permissionLabel: {
    flex: 1,
    fontSize: 15,
    color: colors.text,
    fontWeight: '500' as const,
  },
  permissionLabelCompleted: {
    color: colors.textSecondary,
  },
  permissionStatus: {
    width: 24,
    alignItems: 'center',
  },
  pendingIcon: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.border,
  },
  locationResult: {
    marginBottom: 24,
    gap: 12,
  },
  successCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.success}10`,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: `${colors.success}30`,
  },
  resultTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  successTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.success,
    marginBottom: 2,
  },
  successText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  errorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.error}10`,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: `${colors.error}30`,
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: colors.error,
    marginBottom: 2,
  },
  errorText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  coordsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderRadius: 8,
    padding: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  coordsText: {
    fontSize: 12,
    color: colors.textMuted,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${colors.warning}10`,
    borderRadius: 12,
    padding: 14,
    marginBottom: 24,
    gap: 10,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: colors.warning,
    lineHeight: 18,
  },
  actions: {
    marginTop: 'auto',
    gap: 12,
  },
  verifyButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  verifyButtonPressed: {
    opacity: 0.9,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  verifyingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 12,
  },
  verifyingText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  proceedButton: {
    backgroundColor: colors.success,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  proceedButtonPressed: {
    opacity: 0.9,
  },
  proceedButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  retryButton: {
    backgroundColor: colors.warning,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
  },
  retryButtonPressed: {
    opacity: 0.9,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600' as const,
  },
  cancelButton: {
    backgroundColor: colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
  },
  cancelButtonPressed: {
    opacity: 0.8,
  },
  cancelButtonText: {
    color: colors.textSecondary,
    fontSize: 15,
    fontWeight: '500' as const,
  },
});
