import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFinanceStore } from '../store/useFinanceStore';
import { supabase } from '../lib/supabase';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

export default function SettingsScreen() {
  const { user, setUser, logout } = useFinanceStore();

  const [email, setEmail] = useState(user.email || '');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  
  const [firstName, setFirstName] = useState(user.firstName || '');
  const [lastName, setLastName] = useState(user.lastName || '');

  const handleAuth = async () => {
    if (!email || !password) return Alert.alert('Error', 'Please enter email and password');
    setIsLoading(true);

    if (isSignUp) {
      const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
      if (error) Alert.alert('Registration Failed', error.message);
      else {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        // If email confirmation is off, session is returned automatically!
        if (!data.session) Alert.alert('Success', 'Please check your inbox for verification!');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) Alert.alert('Login Failed', error.message);
      else Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    
    setIsLoading(false);
  };

  const handleSaveProfile = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setUser({ firstName, lastName });
    Alert.alert('Success', 'Profile successfully updated!');
  };

  const handleLogout = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    await supabase.auth.signOut();
    logout();
    setEmail('');
    setPassword('');
  };

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-black">
      <ScrollView className="flex-1 px-6 pt-10" showsVerticalScrollIndicator={false}>
        <Text className="text-white text-[40px] font-bold tracking-tighter mb-8">Settings</Text>

        {!user.isAuthenticated ? (
          <View className="bg-zinc-900 p-6 rounded-[32px]">
             <View className="w-16 h-16 rounded-full bg-blue-500/20 items-center justify-center mb-6 self-center">
               <Feather name="log-in" size={32} color="#3B82F6" />
             </View>
             <Text className="text-white text-2xl font-bold text-center mb-6">Welcome Back</Text>
             
             <Text className="text-zinc-500 font-medium mb-2 ml-1 tracking-wide">Email</Text>
             <TextInput 
               value={email}
               onChangeText={setEmail}
               placeholder="you@example.com"
               placeholderTextColor="#71717A"
               keyboardType="email-address"
               autoCapitalize="none"
               className="w-full bg-black text-white text-lg rounded-2xl px-5 py-4 mb-4 border border-zinc-800"
             />

             <Text className="text-zinc-500 font-medium mb-2 ml-1 tracking-wide">Password</Text>
             <TextInput 
               value={password}
               onChangeText={setPassword}
               placeholder="••••••••"
               placeholderTextColor="#71717A"
               secureTextEntry
               className="w-full bg-black text-white text-lg rounded-2xl px-5 py-4 mb-8 border border-zinc-800"
             />

             <TouchableOpacity 
               activeOpacity={0.8}
               onPress={handleAuth}
               disabled={isLoading}
               className={`w-full py-4 rounded-full items-center shadow-lg mb-4 ${isLoading ? 'bg-zinc-300' : 'bg-white'}`}
             >
               <Text className="text-black font-bold text-xl">{isLoading ? 'Loading...' : (isSignUp ? 'Create Account' : 'Sign In')}</Text>
             </TouchableOpacity>

             <TouchableOpacity 
               activeOpacity={0.6}
               onPress={() => {
                 Haptics.selectionAsync();
                 setIsSignUp(!isSignUp);
               }}
               className="w-full py-2 items-center"
             >
               <Text className="text-zinc-400 font-medium">
                 {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
               </Text>
             </TouchableOpacity>
          </View>
        ) : (
          <View>
            <View className="bg-zinc-900 p-6 rounded-[32px] mb-6">
               <View className="flex-row items-center mb-6">
                 <View className="w-14 h-14 rounded-full bg-emerald-500/20 items-center justify-center mr-4">
                   <Feather name="user" size={24} color="#10B981" />
                 </View>
                 <View className="flex-1">
                   {user.firstName || user.lastName ? (
                     <Text className="text-white text-xl font-bold mb-1" numberOfLines={1}>
                       {user.firstName} {user.lastName}
                     </Text>
                   ) : (
                     <Text className="text-white text-xl font-bold mb-1">Authenticated</Text>
                   )}
                   <Text className="text-zinc-400 font-medium" numberOfLines={1}>{user.email}</Text>
                 </View>
               </View>

               <Text className="text-zinc-500 font-medium mb-2 ml-1 tracking-wide">First Name</Text>
               <TextInput 
                 value={firstName}
                 onChangeText={setFirstName}
                 placeholder="Enter your first name"
                 placeholderTextColor="#71717A"
                 className="w-full bg-black text-white text-lg rounded-2xl px-5 py-4 mb-4 border border-zinc-800"
               />

               <Text className="text-zinc-500 font-medium mb-2 ml-1 tracking-wide">Last Name</Text>
               <TextInput 
                 value={lastName}
                 onChangeText={setLastName}
                 placeholder="Enter your last name"
                 placeholderTextColor="#71717A"
                 className="w-full bg-black text-white text-lg rounded-2xl px-5 py-4 mb-6 border border-zinc-800"
               />

               <TouchableOpacity 
                 activeOpacity={0.8}
                 onPress={handleSaveProfile}
                 className="w-full bg-white py-4 rounded-full items-center shadow-lg"
               >
                 <Text className="text-black font-bold text-xl">Save Profile</Text>
               </TouchableOpacity>
            </View>

            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={handleLogout}
              className="bg-red-500/10 border border-red-500/30 py-4 rounded-full items-center flex-row justify-center mb-6"
            >
               <Feather name="log-out" size={20} color="#EF4444" className="mr-2" />
               <Text className="text-red-400 font-bold text-lg ml-2">Log Out</Text>
            </TouchableOpacity>
          </View>
        )}

        <View className="h-40" />
      </ScrollView>
    </SafeAreaView>
  );
}
