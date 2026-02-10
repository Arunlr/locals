import { useState, useEffect, useCallback, useMemo } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { VerificationRequest, VerificationReport, Priority, PlaceType } from '@/types';
import { mockRequests, mockReports, availableTasks } from '@/mocks/data';

const REQUESTS_STORAGE_KEY = '@locals_requests';

export const [RequestsProvider, useRequests] = createContextHook(() => {
  const [requests, setRequests] = useState<VerificationRequest[]>(mockRequests);
  const [reports, setReports] = useState<VerificationReport[]>(mockReports);
  const [tasks, setTasks] = useState<VerificationRequest[]>(availableTasks);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredData();
  }, []);

  const loadStoredData = async () => {
    try {
      const stored = await AsyncStorage.getItem(REQUESTS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setRequests(parsed.requests || mockRequests);
        setReports(parsed.reports || mockReports);
      }
    } catch (error) {
      console.log('Error loading requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveData = async (newRequests: VerificationRequest[], newReports: VerificationReport[]) => {
    try {
      await AsyncStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify({
        requests: newRequests,
        reports: newReports,
      }));
    } catch (error) {
      console.log('Error saving requests:', error);
    }
  };

  const createRequest = useCallback(async (data: {
    city: string;
    placeType: PlaceType;
    placeName: string;
    address: string;
    priorities: Priority[];
  }) => {
    const newRequest: VerificationRequest = {
      id: `req-${Date.now()}`,
      userId: 'user-1',
      ...data,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      reward: data.priorities.length * 25 + 50,
    };

    const updated = [newRequest, ...requests];
    setRequests(updated);
    await saveData(updated, reports);
    
    return newRequest;
  }, [requests, reports]);

  const acceptTask = useCallback(async (requestId: string, localId: string) => {
    const updatedRequests = requests.map(r => 
      r.id === requestId 
        ? { ...r, status: 'in_progress' as const, localId, updatedAt: new Date().toISOString() }
        : r
    );
    
    const updatedTasks = tasks.filter(t => t.id !== requestId);
    
    setRequests(updatedRequests);
    setTasks(updatedTasks);
    await saveData(updatedRequests, reports);
  }, [requests, tasks, reports]);

  const submitVerification = useCallback(async (
    requestId: string, 
    localId: string,
    checklist: {
      safetyRating: number;
      cleanlinessRating: number;
      noiseLevel: number;
      connectivityRating: number;
      notes: string;
    }
  ) => {
    const updatedRequests = requests.map(r =>
      r.id === requestId
        ? { ...r, status: 'completed' as const, updatedAt: new Date().toISOString() }
        : r
    );

    const avgScore = (checklist.safetyRating + checklist.cleanlinessRating + 
                     checklist.connectivityRating + (5 - checklist.noiseLevel + 1)) / 4;
    
    const trustScore = avgScore >= 4 ? 'high' : avgScore >= 3 ? 'medium' : 'low';

    const newReport: VerificationReport = {
      id: `report-${Date.now()}`,
      requestId,
      submission: {
        id: `sub-${Date.now()}`,
        requestId,
        localId,
        mediaUrls: [
          'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600',
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600',
        ],
        timestamp: new Date().toISOString(),
        location: { latitude: 12.9352, longitude: 77.6245 },
        checklist,
        submittedAt: new Date().toISOString(),
      },
      local: {
        id: localId,
        name: 'Priya Sharma',
        email: 'priya@locals.com',
        role: 'local',
        trustLevel: 'gold',
        completedVerifications: 48,
        credits: 2400,
        city: 'Bangalore',
      },
      trustScore: trustScore as 'high' | 'medium' | 'low',
      insights: {
        safety: checklist.safetyRating >= 4 ? 'Good security measures in place.' : 'Security could be improved.',
        cleanliness: checklist.cleanlinessRating >= 4 ? 'Well-maintained and clean.' : 'Cleanliness is average.',
        noise: checklist.noiseLevel <= 2 ? 'Quiet environment.' : 'Moderate to high noise levels.',
        connectivity: checklist.connectivityRating >= 4 ? 'Good transport and internet access.' : 'Connectivity is limited.',
      },
      generatedAt: new Date().toISOString(),
    };

    const updatedReports = [newReport, ...reports];
    
    setRequests(updatedRequests);
    setReports(updatedReports);
    await saveData(updatedRequests, updatedReports);

    return newReport;
  }, [requests, reports]);

  const getReportByRequestId = useCallback((requestId: string) => {
    return reports.find(r => r.requestId === requestId);
  }, [reports]);

  const getUserRequests = useMemo(() => {
    return requests.filter(r => r.userId === 'user-1');
  }, [requests]);

  return {
    requests,
    reports,
    tasks,
    isLoading,
    createRequest,
    acceptTask,
    submitVerification,
    getReportByRequestId,
    getUserRequests,
  };
});
