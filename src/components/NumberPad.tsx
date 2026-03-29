import React from 'react';
import { View, Text, Pressable, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const BUTTON_SIZE = Math.min((width / 3) - 36, 82); // Cap the button size!

interface NumberPadProps {
  onKeyPress: (key: string) => void;
  onDelete: () => void;
  onSubmit: () => void;
  submitLabel?: string;
  submitColor?: string;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const NumberPadButton = ({ 
  label, 
  onPress, 
  icon 
}: { 
  label?: string; 
  onPress: () => void; 
  icon?: React.ReactNode; 
}) => {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    scale.value = withSpring(0.9, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return (
    <AnimatedPressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      className="items-center justify-center m-1 rounded-full"
      style={[
        { width: BUTTON_SIZE, height: BUTTON_SIZE },
        animatedStyle
      ]}
    >
      {icon ? icon : <Text className="text-white text-3xl font-medium">{label}</Text>}
    </AnimatedPressable>
  );
};

export default function NumberPad({ 
  onKeyPress, 
  onDelete, 
  onSubmit, 
  submitLabel = 'Save',
  submitColor = 'bg-white'
}: NumberPadProps) {
  const keys = [
    ['1', '2', '3'],
    ['4', '5', '6'],
    ['7', '8', '9'],
    ['.', '0', 'delete']
  ];

  return (
    <View className="flex flex-col items-center w-full px-4 pb-2">
      {keys.map((row, rowIndex) => (
        <View key={rowIndex} className="flex flex-row justify-between w-full mb-1">
          {row.map((key) => {
            if (key === 'delete') {
              return (
                <NumberPadButton 
                  key={key} 
                  icon={<Feather name="delete" color="white" size={28} />} 
                  onPress={onDelete} 
                />
              );
            }
            return (
              <NumberPadButton 
                key={key} 
                label={key} 
                onPress={() => onKeyPress(key)} 
              />
            );
          })}
        </View>
      ))}
      <AnimatedPressable
        className={`mt-4 w-full rounded-full py-4 items-center justify-center ${submitColor}`}
        onPressIn={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)}
        onPress={onSubmit}
      >
        <Text className={`text-xl font-bold ${submitColor === 'bg-white' ? 'text-black' : 'text-white'}`}>
          {submitLabel}
        </Text>
      </AnimatedPressable>
    </View>
  );
}
