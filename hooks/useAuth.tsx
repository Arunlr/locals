import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { User, Local } from '@/types';
import { mockUsers, mockLocals } from '@/mocks/data';

const AUTH_STORAGE_KEY = '@locals_auth';

interface AuthState {
  user: User | Local | null;
  isAuthenticated: boolean;
  isLocalMode: boolean;
  isLoading: boolean;
}

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLocalMode: false,
    isLoading: true,
  });

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const stored = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setState({
          user: parsed.user,
          isAuthenticated: true,
          isLocalMode: parsed.isLocalMode,
          isLoading: false,
        });
      } else {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    } catch (error) {
      console.log('Error loading auth:', error);
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const loginAsUser = useCallback(async (email: string) => {
    const user = mockUsers.find(u => u.email === email) || {
      id: `user-${Date.now()}`,
      name: email.split('@')[0],
      email,
      role: 'user' as const,
    };
    
    const authData = { user, isLocalMode: false };
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    
    setState({
      user,
      isAuthenticated: true,
      isLocalMode: false,
      isLoading: false,
    });
    
    return user;
  }, []);

  const loginAsLocal = useCallback(async (email: string, password: string) => {
    const local = mockLocals.find(l => l.email === email);
    
    if (!local) {
      throw new Error('Invalid credentials');
    }
    
    const authData = { user: local, isLocalMode: true };
    await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    
    setState({
      user: local,
      isAuthenticated: true,
      isLocalMode: true,
      isLoading: false,
    });
    
    return local;
  }, []);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
    setState({
      user: null,
      isAuthenticated: false,
      isLocalMode: false,
      isLoading: false,
    });
  }, []);

  const quickLoginAsUser = useCallback(async () => {
    return loginAsUser('alex@example.com');
  }, [loginAsUser]);

  return {
    ...state,
    loginAsUser,
    loginAsLocal,
    logout,
    quickLoginAsUser,
  };
});
