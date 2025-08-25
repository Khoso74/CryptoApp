import React from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '../src/context/AuthContext';
import { MarketProvider } from '../src/context/MarketContext';
import { AppProvider } from '../src/context/AppContext';

// Prevent the splash screen from auto-hiding before asset loading is complete
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <AuthProvider>
      <MarketProvider>
        <AppProvider>
          <>
            <StatusBar style="light" backgroundColor="#020617" />
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#020617' },
              }}
            >
              <Stack.Screen 
                name="(auth)" 
                options={{ 
                  headerShown: false,
                  presentation: 'card',
                }} 
              />
              <Stack.Screen 
                name="(tabs)" 
                options={{ 
                  headerShown: false,
                  gestureEnabled: false,
                }} 
              />
              <Stack.Screen 
                name="modal/[coin]" 
                options={{ 
                  presentation: 'modal',
                  headerShown: false,
                }} 
              />
            </Stack>
          </>
        </AppProvider>
      </MarketProvider>
    </AuthProvider>
  );
}