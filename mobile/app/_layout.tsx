import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import {
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { AuthProvider } from '@/context/AuthContext';
import { SoundProvider } from '@/context/SoundContext';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { UiSizeProvider } from '@/context/UiSizeContext';

function RootStack() {
  const { resolvedTheme, palette } = useTheme();

  return (
    <>
      <StatusBar style={resolvedTheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.snow },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="quiz/[id]" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Fredoka_700Bold,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ThemeProvider>
      <UiSizeProvider>
        <SoundProvider>
          <AuthProvider>
            <RootStack />
          </AuthProvider>
        </SoundProvider>
      </UiSizeProvider>
    </ThemeProvider>
  );
}
