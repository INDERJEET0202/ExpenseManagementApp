import React from 'react';
import { View, Text } from 'react-native';

export default function Footer() {
  return (
    <View className="items-center justify-center opacity-80">
      <Text className="text-zinc-500 font-medium mb-0.5 text-[10px]">Made with ❤️ by AntiGravity and Indrajit</Text>
      <Text className="text-zinc-600 text-[10px] text-center">currently in Beta stage</Text>
    </View>
  );
}
