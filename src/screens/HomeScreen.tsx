import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal, TextInput } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFinanceStore } from '../store/useFinanceStore';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

interface Props {
  onOpenInput: () => void;
}

export default function HomeScreen({ onOpenInput }: Props) {
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { transactions, budget, categories } = useFinanceStore();
  const insets = useSafeAreaInsets();

  const renderTransaction = (tx: any) => {
    const cat = categories.find(c => c.id === tx.category_id);
    const iconName = cat?.icon_name || (tx.type === 'income' ? 'dollar-sign' : 'shopping-bag');
    const color = cat?.hex_color || (tx.type === 'income' ? '#10B981' : '#EF4444');
    return (
      <View key={tx.id} className="flex-row justify-between items-center mb-6">
        <View className="flex-row items-center">
          <View className="w-14 h-14 rounded-full items-center justify-center" style={{ backgroundColor: `${color}20` }}>
            <Feather name={iconName as any} size={24} color={color} />
          </View>
          <View className="ml-4">
            <Text className="text-white text-xl font-semibold tracking-tight">{tx.note || 'Untitled'}</Text>
            <Text className="text-zinc-500 text-sm mt-1">{new Date(tx.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
          </View>
        </View>
        <Text
          className={`text-xl font-bold max-w-[40%] text-right ${tx.type === 'income' ? 'text-emerald-400' : 'text-white'}`}
          numberOfLines={1}
          adjustsFontSizeToFit
        >
          {tx.type === 'income' ? '+' : '-'}₹{tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </Text>
      </View>
    );
  };

  const totalIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const remaining = (budget?.monthly_limit || 0) + totalIncome - totalExpense;

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-black">
      {/* Search Overlay */}
      <Modal visible={isSearching} animationType="slide" transparent={false}>
        <View className="flex-1 bg-black" style={{ paddingTop: Math.max(insets.top, 40) }}>
          <View className="flex-row items-center px-6 pt-2 mb-6">
            <TouchableOpacity onPress={() => setIsSearching(false)} className="mr-4 p-2">
              <Feather name="arrow-left" size={24} color="white" />
            </TouchableOpacity>
            <TextInput
              autoFocus
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search transactions..."
              placeholderTextColor="#71717A"
              className="flex-1 bg-zinc-900 w-full text-white text-lg rounded-full px-5 py-3 font-medium"
            />
          </View>
          <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
            {searchQuery.trim() !== '' && transactions.filter(tx =>
              tx.note?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              categories.find(c => c.id === tx.category_id)?.name.toLowerCase().includes(searchQuery.toLowerCase())
            ).length === 0 && (
                <Text className="text-zinc-500 text-center mt-10 text-lg">No results found for '{searchQuery}'</Text>
              )}

            {searchQuery.trim() !== '' ? transactions.filter(tx =>
              tx.note?.toLowerCase().includes(searchQuery.toLowerCase()) ||
              categories.find(c => c.id === tx.category_id)?.name.toLowerCase().includes(searchQuery.toLowerCase())
            ).map(tx => renderTransaction(tx)) : (
              <View className="items-center mt-10 opacity-50">
                <Feather name="search" size={48} color="#71717A" className="mb-4" />
                <Text className="text-zinc-500 text-lg text-center mt-4">Search by note or category...</Text>
              </View>
            )}
          </ScrollView>
        </View>
      </Modal>

      <ScrollView className="flex-1 px-6 pt-2" showsVerticalScrollIndicator={false}>
        {/* Header containing the Search Trigger */}
        <View className="flex-row justify-between items-center w-full mb-6">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              setIsSearching(true);
            }}
            className="w-12 h-12 rounded-full bg-zinc-900 items-center justify-center border border-zinc-800"
          >
            <Feather name="search" size={20} color="white" />
          </TouchableOpacity>
          <View className="w-12 h-12" />
        </View>

        <View className="items-center mb-10">
          <Text className="text-zinc-400 text-base font-medium mb-1 tracking-wider uppercase">Remaining Budget</Text>
          <Text
            className="text-white text-[64px] font-bold tracking-tighter w-full text-center px-4"
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.5}
          >
            ₹{remaining.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
        </View>

        <View className="flex-row justify-between mb-10 gap-4">
          <View className="bg-zinc-900 rounded-[32px] p-6 flex-1 items-start">
            <View className="w-10 h-10 rounded-full bg-emerald-500/20 items-center justify-center mb-4">
              <Feather name="arrow-down" color="#10B981" size={20} />
            </View>
            <Text className="text-zinc-500 font-medium mb-1 tracking-wide">Income</Text>
            <Text
              className="text-white text-2xl font-bold"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
            >
              ₹{totalIncome.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
          </View>
          <View className="bg-zinc-900 rounded-[32px] p-6 flex-1 items-start ml-4 overflow-hidden">
            <View className="w-10 h-10 rounded-full bg-red-500/20 items-center justify-center mb-4">
              <Feather name="arrow-up" color="#EF4444" size={20} />
            </View>
            <Text className="text-zinc-500 font-medium mb-1 tracking-wide">Spent</Text>
            <Text
              className="text-white text-2xl font-bold"
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
            >
              ₹{totalExpense.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
          </View>
        </View>

        <View className="mb-6 flex-row justify-between items-end">
          <Text className="text-white text-2xl font-semibold tracking-tight">Recent</Text>
        </View>

        {transactions.length === 0 && (
          <View className="items-center justify-center mt-10">
            <Text className="text-zinc-600 text-lg">No transactions yet.</Text>
          </View>
        )}

        {transactions.slice(0, 10).map(tx => renderTransaction(tx))}

        <View className="h-32" />
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
          onOpenInput();
        }}
        className="absolute bottom-10 right-6 w-16 h-16 bg-white rounded-full items-center justify-center shadow-lg"
      >
        <Feather name="plus" color="black" size={32} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
