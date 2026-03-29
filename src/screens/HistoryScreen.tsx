import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';

export default function HistoryScreen() {
  const transactions = useFinanceStore(state => state.transactions);
  const categories = useFinanceStore(state => state.categories);

  const grouped = transactions.reduce((acc, tx) => {
    const dateStr = new Date(tx.date).toLocaleDateString(undefined, {
      month: 'long', day: 'numeric', year: 'numeric'
    });
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(tx);
    return acc;
  }, {} as Record<string, typeof transactions>);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-black">
      <ScrollView className="flex-1 px-6 pt-10" showsVerticalScrollIndicator={false}>
        <Text className="text-white text-[40px] font-bold tracking-tighter mb-8">History</Text>

        {Object.keys(grouped).length === 0 && (
          <Text className="text-zinc-500 text-lg mt-10">No history yet.</Text>
        )}

        {Object.entries(grouped).map(([date, txs]) => (
          <View key={date} className="mb-8">
            <Text className="text-zinc-500 font-medium tracking-wider uppercase mb-4">{date}</Text>
            {txs.map(tx => {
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
            })}
          </View>
        ))}
        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
