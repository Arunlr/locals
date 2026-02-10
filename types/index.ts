export type PlaceType = 'hotel' | 'pg' | 'school' | 'college' | 'area';

export type RequestStatus = 'pending' | 'in_progress' | 'completed';

export type TrustLevel = 'bronze' | 'silver' | 'gold' | 'platinum';

export type TrustScore = 'high' | 'medium' | 'low';

export type Priority = 'safety' | 'cleanliness' | 'noise' | 'connectivity';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'user' | 'local';
}

export interface Local extends User {
  role: 'local';
  trustLevel: TrustLevel;
  completedVerifications: number;
  credits: number;
  city: string;
  bio?: string;
}

export interface VerificationRequest {
  id: string;
  userId: string;
  city: string;
  placeType: PlaceType;
  placeName: string;
  address: string;
  priorities: Priority[];
  status: RequestStatus;
  localId?: string;
  createdAt: string;
  updatedAt: string;
  reward: number;
  distance?: number;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface VerificationStatus {
  cameraPermission: 'pending' | 'granted' | 'denied';
  mediaPermission: 'pending' | 'granted' | 'denied';
  locationPermission: 'pending' | 'granted' | 'denied';
  locationVerified: boolean;
  currentLocation: {
    latitude: number;
    longitude: number;
  } | null;
  distanceFromTask: number | null;
  isWithinRange: boolean;
}

export interface VerificationSubmission {
  id: string;
  requestId: string;
  localId: string;
  mediaUrls: string[];
  timestamp: string;
  location: {
    latitude: number;
    longitude: number;
  };
  checklist: {
    safetyRating: number;
    cleanlinessRating: number;
    noiseLevel: number;
    connectivityRating: number;
    notes: string;
  };
  submittedAt: string;
}

export interface VerificationReport {
  id: string;
  requestId: string;
  submission: VerificationSubmission;
  local: Local;
  trustScore: TrustScore;
  insights: {
    safety: string;
    cleanliness: string;
    noise: string;
    connectivity: string;
  };
  generatedAt: string;
}
