import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useFinanceStore } from '../store/useFinanceStore';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { LineChart } from 'react-native-chart-kit';

export default function InsightsScreen() {
  const transactions = useFinanceStore(state => state.transactions);
  const screenWidth = Dimensions.get('window').width;

  const availableMonths = useMemo(() => {
    const months = new Set<string>();
    transactions.forEach(t => {
      const date = new Date(t.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      months.add(monthKey);
    });
    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    months.add(currentMonthKey);
    
    return Array.from(months).sort().reverse();
  }, [transactions]);

  const [selectedMonth, setSelectedMonth] = useState<string | 'overall'>(availableMonths[0]);

  const filteredTransactions = useMemo(() => {
    if (selectedMonth === 'overall') return transactions;
    return transactions.filter(t => {
      const date = new Date(t.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      return monthKey === selectedMonth;
    });
  }, [transactions, selectedMonth]);

  const totalIncome = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  const maxAmount = Math.max(totalIncome, totalExpense, 1);
  const incomeHeight = (totalIncome / maxAmount) * 100;
  const expenseHeight = (totalExpense / maxAmount) * 100;

  const formatMonthLabel = (monthKey: string) => {
    if (monthKey === 'overall') return 'Overall Trends';
    const [year, month] = monthKey.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleString('default', { month: 'long', year: 'numeric' });
  };

  const lineChartData = useMemo(() => {
    if (selectedMonth !== 'overall') return null;
    
    const sortedMonths = [...availableMonths].reverse(); // oldest to newest
    
    const labels = sortedMonths.map(m => {
      const [year, month] = m.split('-');
      const date = new Date(parseInt(year), parseInt(month) - 1);
      return date.toLocaleString('default', { month: 'short' });
    });

    const incomeData = sortedMonths.map(m => 
      transactions.filter(t => t.type === 'income' && t.date.startsWith(m)).reduce((s, t) => s + t.amount, 0)
    );

    const expenseData = sortedMonths.map(m => 
      transactions.filter(t => t.type === 'expense' && t.date.startsWith(m)).reduce((s, t) => s + t.amount, 0)
    );

    return {
      labels: labels.length > 0 ? labels : ['Now'],
      datasets: [
        { data: incomeData.length > 0 ? incomeData : [0], color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})` },
        { data: expenseData.length > 0 ? expenseData : [0], color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})` }
      ],
      legend: ['Income', 'Spent']
    };
  }, [transactions, selectedMonth, availableMonths]);

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-black">
      <ScrollView className="flex-1 px-6 pt-10" showsVerticalScrollIndicator={false}>
        <View className="flex-row justify-between items-end mb-8">
          <Text className="text-white text-[40px] font-bold tracking-tighter">Insights</Text>
        </View>

        <View className="bg-zinc-900 rounded-[32px] p-6 items-center mb-8 shadow-xl shadow-black/50">
          <Text className="text-white text-2xl font-bold mb-1 self-start">
            {selectedMonth === 'overall' ? 'Cash Flow Trend' : 'Cash Flow'}
          </Text>
          <Text className="text-emerald-500 font-semibold mb-6 self-start">{formatMonthLabel(selectedMonth)}</Text>

          {selectedMonth === 'overall' && lineChartData ? (
             <View className="w-full items-center -ml-2 mt-4">
               <LineChart
                 data={lineChartData}
                 width={screenWidth - 60}
                 height={220}
                 chartConfig={{
                   backgroundColor: '#18181b', // zinc-900
                   backgroundGradientFrom: '#18181b',
                   backgroundGradientTo: '#18181b',
                   decimalPlaces: 0,
                   color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
                   labelColor: (opacity = 1) => `rgba(161, 161, 170, ${opacity})`, // zinc-400
                   style: { borderRadius: 16 },
                   propsForDots: { r: '4', strokeWidth: '2' },
                 }}
                 bezier
                 style={{ marginVertical: 8, borderRadius: 16 }}
               />
             </View>
          ) : (
            <>
              <View className="h-48 flex-row items-end justify-around w-full px-10 mb-2">
                <View className="items-center">
                  <Text className="text-emerald-400 font-bold mb-2">₹{totalIncome.toFixed(0)}</Text>
                  <View className="w-16 bg-emerald-500 rounded-t-xl" style={{ height: `${incomeHeight}%`, minHeight: 4 }} />
                </View>
                <View className="items-center">
                  <Text className="text-red-400 font-bold mb-2">₹{totalExpense.toFixed(0)}</Text>
                  <View className="w-16 bg-red-500 rounded-t-xl" style={{ height: `${expenseHeight}%`, minHeight: 4 }} />
                </View>
              </View>
              <View className="flex-row justify-around w-full px-10 border-t border-zinc-800 pt-3">
                <Text className="text-zinc-400 font-semibold w-16 text-center">Income</Text>
                <Text className="text-zinc-400 font-semibold w-16 text-center">Spent</Text>
              </View>
            </>
          )}
        </View>

        <Text className="text-white text-xl font-bold tracking-tight mb-4 px-2">Time Period</Text>
        
        <View className="gap-3 mb-12">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              setSelectedMonth('overall');
            }}
            className={`px-5 py-4 rounded-2xl flex-row items-center justify-between border ${selectedMonth === 'overall' ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-800 bg-zinc-900'}`}
          >
            <Text className={`font-bold text-lg ${selectedMonth === 'overall' ? 'text-emerald-400' : 'text-zinc-300'}`}>
              Overall Time
            </Text>
            {selectedMonth === 'overall' && <View className="w-3 h-3 rounded-full bg-emerald-500" />}
          </TouchableOpacity>

          {availableMonths.map((m) => {
            const isSelected = selectedMonth === m;
            return (
              <TouchableOpacity
                key={m}
                activeOpacity={0.7}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedMonth(m);
                }}
                className={`px-5 py-4 rounded-2xl flex-row items-center justify-between border ${isSelected ? 'border-emerald-500 bg-emerald-500/10' : 'border-zinc-800 bg-zinc-900'}`}
              >
                <Text className={`font-bold text-lg ${isSelected ? 'text-emerald-400' : 'text-zinc-300'}`}>
                  {formatMonthLabel(m)}
                </Text>
                {isSelected && <View className="w-3 h-3 rounded-full bg-emerald-500" />}
              </TouchableOpacity>
            )
          })}
        </View>

        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  );
}
