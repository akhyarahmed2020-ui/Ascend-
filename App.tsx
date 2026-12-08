import React, { useEffect, useState } from 'react';
import { BackHandler, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk';
import { StoreProvider } from './src/store';
import { Home } from './src/screens/Home';
import { RoutineScreen } from './src/screens/Routine';
import { YearScreen } from './src/screens/Year';
import { SettingsScreen } from './src/screens/Settings';
import type { RoutineId } from './src/types';
import { C } from './src/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});
SystemUI.setBackgroundColorAsync(C.bg).catch(() => {});

type Screen = { name: 'home' } | { name: 'routine'; id: RoutineId } | { name: 'year' } | { name: 'settings' };

function Main() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const home = () => setScreen({ name: 'home' });

  // Android back button returns to the home screen.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen.name === 'home') return false;
      home();
      return true;
    });
    return () => sub.remove();
  }, [screen.name]);

  if (screen.name === 'routine') return <RoutineScreen id={screen.id} onBack={home} />;
  if (screen.name === 'year') return <YearScreen onBack={home} />;
  if (screen.name === 'settings') return <SettingsScreen onBack={home} />;
  return (
    <Home
      openRoutine={(id) => setScreen({ name: 'routine', id })}
      openYear={() => setScreen({ name: 'year' })}
      openSettings={() => setScreen({ name: 'settings' })}
    />
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, SpaceGrotesk_700Bold });
  const [dataReady, setDataReady] = useState(false);

  useEffect(() => {
    if (fontsLoaded && dataReady) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, dataReady]);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        {fontsLoaded && (
          <StoreProvider onReady={() => setDataReady(true)}>
            <Main />
          </StoreProvider>
        )}
      </View>
    </SafeAreaProvider>
  );
}
