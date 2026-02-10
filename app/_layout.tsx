import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider } from "@/hooks/useAuth";
import { RequestsProvider } from "@/hooks/useRequests";
import colors from "@/constants/colors";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen 
        name="report/[id]" 
        options={{ 
          headerShown: true,
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
        }} 
      />
      <Stack.Screen 
        name="local/login" 
        options={{ 
          headerShown: true,
          title: 'Local Login',
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
        }} 
      />
      <Stack.Screen 
        name="local/tasks" 
        options={{ 
          headerShown: false,
        }} 
      />
      <Stack.Screen 
        name="local/upload/[id]" 
        options={{ 
          headerShown: true,
          title: 'Submit Verification',
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
        }} 
      />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AuthProvider>
          <RequestsProvider>
            <RootLayoutNav />
          </RequestsProvider>
        </AuthProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
