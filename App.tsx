import 'react-native-gesture-handler';
import './global.css';

import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, Text, Modal } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import InputScreen from './src/screens/InputScreen';
import HistoryScreen from './src/screens/HistoryScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import Footer from './src/components/Footer';
import { StatusBar } from 'expo-status-bar';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useFinanceStore } from './src/store/useFinanceStore';
import { supabase } from './src/lib/supabase';

export default function App() {
  const { user, setUser, logout } = useFinanceStore();
  const [showSplash, setShowSplash] = useState(true);
  const [tab, setTab] = useState<'home' | 'history' | 'insights' | 'settings'>('home');
  const [isInputOpen, setIsInputOpen] = useState(false);

  const handleOpenInput = () => {
    if (!user.isAuthenticated) {
      setTab('settings');
      return;
    }
    setIsInputOpen(true);
  };
  
  const handleCloseInput = () => setIsInputOpen(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({ email: session.user.email, isAuthenticated: true });
        useFinanceStore.getState().fetchCloudData();
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser({ email: session.user.email, isAuthenticated: true });
        useFinanceStore.getState().fetchCloudData();
      } else {
        logout();
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  if (showSplash) {
    return (
      <GestureHandlerRootView style={styles.container}>
        <SafeAreaProvider>
          <StatusBar style="light" />
          <OnboardingScreen onEnter={() => {
            setShowSplash(false);
            if (!user.isAuthenticated) setTab('settings');
          }} />
        </SafeAreaProvider>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <StatusBar style="light" />

        <View className="flex-1 bg-black">
          {tab === 'home' && (
            <Animated.View key="home" entering={FadeIn.duration(150)} className="flex-1">
              <HomeScreen onOpenInput={handleOpenInput} />
            </Animated.View>
          )}
          {tab === 'history' && (
            <Animated.View key="history" entering={FadeIn.duration(150)} className="flex-1">
              <HistoryScreen />
            </Animated.View>
          )}
          {tab === 'insights' && (
            <Animated.View key="insights" entering={FadeIn.duration(150)} className="flex-1">
              <InsightsScreen />
            </Animated.View>
          )}
          {tab === 'settings' && (
            <Animated.View key="settings" entering={FadeIn.duration(150)} className="flex-1">
              <SettingsScreen />
            </Animated.View>
          )}
        </View>

        <View className="w-full flex-row items-center justify-around bg-zinc-900 pb-8 pt-4 border-t border-zinc-800">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => { setTab('home'); Haptics.selectionAsync(); }}
            className="items-center px-4"
          >
            <Feather name="home" color={tab === 'home' ? 'white' : '#71717A'} size={28} />
            <Text className={`text-[11px] mt-1 font-medium ${tab === 'home' ? 'text-white' : 'text-zinc-500'}`}>Home</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => { setTab('history'); Haptics.selectionAsync(); }}
            className="items-center px-4"
          >
            <Feather name="clock" color={tab === 'history' ? 'white' : '#71717A'} size={28} />
            <Text className={`text-[11px] mt-1 font-medium ${tab === 'history' ? 'text-white' : 'text-zinc-500'}`}>History</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => { setTab('insights'); Haptics.selectionAsync(); }}
            className="items-center px-4"
          >
            <Feather name="pie-chart" color={tab === 'insights' ? 'white' : '#71717A'} size={28} />
            <Text className={`text-[11px] mt-1 font-medium ${tab === 'insights' ? 'text-white' : 'text-zinc-500'}`}>Insights</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => { setTab('settings'); Haptics.selectionAsync(); }}
            className="items-center px-4"
          >
            <Feather name="settings" color={tab === 'settings' ? 'white' : '#71717A'} size={28} />
            <Text className={`text-[11px] mt-1 font-medium ${tab === 'settings' ? 'text-white' : 'text-zinc-500'}`}>Settings</Text>
          </TouchableOpacity>
        </View>

        <View className="bg-zinc-900 w-full pb-2">
          <Footer />
        </View>

        <Modal
          visible={isInputOpen}
          animationType="slide"
          presentationStyle="pageSheet"
          onRequestClose={handleCloseInput}
        >
          <View className="flex-1 bg-zinc-900 pt-4">
            <InputScreen onDismiss={handleCloseInput} />
          </View>
        </Modal>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
});
