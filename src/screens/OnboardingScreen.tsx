import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, FadeInUp, SlideInDown } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props {
  onEnter: () => void;
}

export default function OnboardingScreen({ onEnter }: Props) {
  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-black justify-center px-8">
      <View className="flex-1 justify-center items-center">
        <Animated.View
          entering={FadeInDown.delay(200).duration(1000).springify()}
          className="w-32 h-32 mb-10 overflow-hidden rounded-[38px]"
        >
          <Image source={require('../../assets/logo.png')} style={{ width: '100%', height: '100%', resizeMode: 'contain' }} />
        </Animated.View>

        <Animated.Text
          entering={FadeInUp.delay(400).duration(800).springify()}
          className="text-white text-[56px] font-bold tracking-tighter text-center leading-[60px] mb-4"
        >
          Lumina
        </Animated.Text>

        <Animated.Text
          entering={FadeInUp.delay(600).duration(800).springify()}
          className="text-zinc-400 text-xl text-center font-medium px-2 mb-20 leading-8"
        >
          The fastest minimal ledger. Track every expense beautifully.
        </Animated.Text>
      </View>

      <Animated.View entering={SlideInDown.duration(800).springify()} className="w-full pb-10">
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            onEnter();
          }}
          className="w-full bg-white py-5 rounded-full items-center shadow-lg shadow-purple-500/30"
        >
          <Text className="text-purple-700 font-extrabold text-2xl tracking-tight">Get Started</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
}
