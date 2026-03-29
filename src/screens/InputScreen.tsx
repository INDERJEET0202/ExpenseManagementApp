import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, Animated, Alert } from 'react-native';
import NumberPad from '../components/NumberPad';
import { useFinanceStore, TransactionType } from '../store/useFinanceStore';
import * as Haptics from 'expo-haptics';
import { Feather } from '@expo/vector-icons';

interface InputScreenProps {
  onDismiss: () => void;
}

const ICONS = ['shopping-cart', 'coffee', 'home', 'zap', 'film', 'briefcase', 'gift', 'trending-up', 'truck', 'heart', 'headphones', 'monitor', 'book', 'activity', 'camera'];
const COLORS = ['#10B981', '#3B82F6', '#8B5CF6', '#EF4444', '#F59E0B', '#EC4899', '#6366F1', '#14B8A6'];

export default function InputScreen({ onDismiss }: InputScreenProps) {
  const [amount, setAmount] = useState('0');
  const [type, setType] = useState<TransactionType>('expense');
  const [note, setNote] = useState('');

  const addTransaction = useFinanceStore(state => state.addTransaction);
  const allCategories = useFinanceStore(state => state.categories);

  const currentCategories = allCategories.filter(c => c.type === type);
  const [categoryId, setCategoryId] = useState<string | null>(null);

  const [isAddingCat, setIsAddingCat] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatIcon, setNewCatIcon] = useState('shopping-bag');
  const [newCatColor, setNewCatColor] = useState('#3B82F6');

  // Validation Shake State
  const [noteError, setNoteError] = useState(false);
  const [catError, setCatError] = useState(false);
  const noteShakeAnim = useRef(new Animated.Value(0)).current;
  const catShakeAnim = useRef(new Animated.Value(0)).current;

  const triggerShake = (anim: Animated.Value) => {
    Animated.sequence([
      Animated.timing(anim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(anim, { toValue: 0, duration: 50, useNativeDriver: true })
    ]).start();
  };

  useEffect(() => {
    // We intentionally removed the auto-select logic here so the user is forced 
    // to manually select a category, properly triggering the red-shake validation 
    // if they forget!
  }, [type]);

  const updateCategory = useFinanceStore(state => state.updateCategory);
  const deleteCategory = useFinanceStore(state => state.deleteCategory);

  const handleCategoryLongPress = (cat: typeof currentCategories[0]) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Alert.alert(
      `Manage '${cat.name}'`,
      'What would you like to do?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Edit', 
          onPress: () => {
             setEditingCatId(cat.id);
             setNewCatName(cat.name);
             setNewCatIcon(cat.icon_name);
             setNewCatColor(cat.hex_color);
             setIsAddingCat(true);
          } 
        },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Delete Category',
              `Are you sure you want to delete '${cat.name}'?`,
              [
                { text: 'Cancel', style: 'cancel' },
                { 
                  text: 'Delete', 
                  style: 'destructive', 
                  onPress: () => {
                    deleteCategory(cat.id);
                    if (categoryId === cat.id) setCategoryId(null);
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                  }
                }
              ]
            );
          }
        }
      ]
    );
  };

  const handleKeyPress = (key: string) => {
    if (key === '.') {
      if (!amount.includes('.')) setAmount(prev => prev + key);
    } else {
      setAmount(prev => prev === '0' ? key : prev + key);
    }
  };

  const handleDelete = () => {
    setAmount(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
  };

  const handleSubmit = () => {
    const numAmount = parseFloat(amount);
    let hasError = false;

    if (!categoryId) {
      setCatError(true);
      triggerShake(catShakeAnim);
      hasError = true;
    }

    if (!note.trim()) {
      setNoteError(true);
      triggerShake(noteShakeAnim);
      hasError = true;
    }

    if (isNaN(numAmount) || numAmount <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      hasError = true;
    }

    if (hasError) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    addTransaction({
      amount: numAmount,
      type,
      note: note.trim(),
      category_id: categoryId,
      date: new Date().toISOString()
    });

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setAmount('0');
    setNote('');
    onDismiss();
  };

  if (isAddingCat) {
    return (
      <View className="flex-1 px-6">
        <View className="flex-row justify-between items-center mb-8">
          <TouchableOpacity onPress={() => { setIsAddingCat(false); setEditingCatId(null); setNewCatName(''); }}>
            <Feather name="x" size={28} color="#A1A1AA" />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold">{editingCatId ? 'Edit Category' : `New ${type === 'income' ? 'Income' : 'Expense'} Category`}</Text>
          <View className="w-7 h-7" />
        </View>

        <TextInput
          placeholder="Category Name"
          placeholderTextColor="#71717A"
          value={newCatName}
          onChangeText={setNewCatName}
          className="bg-zinc-900 text-white text-xl rounded-2xl px-6 py-4 font-medium mb-6"
          autoFocus
        />

        <View className="items-center mb-6">
          <View className="w-16 h-16 rounded-full items-center justify-center" style={{ backgroundColor: `${newCatColor}20` }}>
            <Feather name={newCatIcon as any} size={28} color={newCatColor} />
          </View>
        </View>

        <Text className="text-zinc-500 font-medium mb-4">Pick a Color</Text>
        <View className="flex-row flex-wrap gap-4 mb-6">
          {COLORS.map(c => (
            <TouchableOpacity key={c} onPress={() => setNewCatColor(c)} className={`w-10 h-10 rounded-full border-2 ${newCatColor === c ? 'border-white' : 'border-transparent'}`} style={{ backgroundColor: c }} />
          ))}
        </View>

        <Text className="text-zinc-500 font-medium mb-4">Pick an Icon</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6 h-[80px]">
          {ICONS.map(i => (
            <TouchableOpacity key={i} onPress={() => setNewCatIcon(i)} className={`w-14 h-14 rounded-2xl items-center justify-center mr-4 ${newCatIcon === i ? 'bg-zinc-800' : 'bg-transparent'}`}>
              <Feather name={i as any} size={24} color={newCatIcon === i ? 'white' : '#71717A'} />
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View className="flex-1 justify-end pb-8">
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              if (!newCatName.trim()) return;
              if (editingCatId) {
                updateCategory(editingCatId, {
                  name: newCatName.trim(),
                  icon_name: newCatIcon as any,
                  hex_color: newCatColor,
                });
              } else {
                useFinanceStore.getState().addCategory({
                  name: newCatName.trim(),
                  type,
                  icon_name: newCatIcon as any,
                  hex_color: newCatColor,
                });
              }
              setNewCatName('');
              setIsAddingCat(false);
              setEditingCatId(null);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }}
            className="w-full bg-white py-4 rounded-full items-center shadow-lg"
          >
            <Text className="text-black font-bold text-xl">{editingCatId ? 'Save Changes' : 'Create Category'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 px-6 pt-4">
      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Type Selector */}
        <View className="flex-row bg-zinc-800 rounded-full p-1 mb-4 self-center">
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              setType('expense');
              setCategoryId(null);
              setCatError(false);
            }}
            className={`px-8 py-2 rounded-full ${type === 'expense' ? 'bg-zinc-600' : 'bg-transparent'}`}
          >
            <Text className={`font-semibold ${type === 'expense' ? 'text-white' : 'text-zinc-400'}`}>Expense</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={() => {
              Haptics.selectionAsync();
              setType('income');
              setCategoryId(null);
              setCatError(false);
            }}
            className={`px-8 py-2 rounded-full ${type === 'income' ? 'bg-zinc-600' : 'bg-transparent'}`}
          >
            <Text className={`font-semibold ${type === 'income' ? 'text-white' : 'text-zinc-400'}`}>Income</Text>
          </TouchableOpacity>
        </View>

        {/* Amount Display */}
        <View className="items-center mb-6 h-20 justify-center">
          <Text
            className={`text-[64px] font-bold tracking-tighter ${type === 'income' ? 'text-emerald-400' : 'text-white'}`}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            ₹{amount}
          </Text>
        </View>

        {/* Category Selector */}
        <Animated.View
          className={`mb-6 rounded-2xl ${catError ? 'bg-red-500/10 border border-red-500 p-1' : 'border border-transparent p-1'}`}
          style={{ transform: [{ translateX: catShakeAnim }] }}
        >
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="overflow-visible pb-2 pt-1">
            {currentCategories.map(cat => {
              const isSelected = categoryId === cat.id;
              return (
                <TouchableOpacity
                  activeOpacity={0.7}
                  key={cat.id}
                  onLongPress={() => handleCategoryLongPress(cat)}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setCategoryId(cat.id);
                    setCatError(false);
                  }}
                  className={`items-center mr-4 p-3 rounded-2xl w-20 ${isSelected ? 'bg-zinc-800 border border-zinc-700' : 'bg-transparent border border-transparent'}`}
                >
                  <View
                    className="w-12 h-12 rounded-full items-center justify-center mb-2"
                    style={{ backgroundColor: `${cat.hex_color}20` }}
                  >
                    <Feather name={cat.icon_name as any} size={20} color={cat.hex_color} />
                  </View>
                  <Text
                    className={`text-xs text-center font-medium ${isSelected ? 'text-white' : 'text-zinc-500'}`}
                    numberOfLines={1}
                  >
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                Haptics.selectionAsync();
                setIsAddingCat(true);
              }}
              className="items-center mr-4 p-3 rounded-2xl w-20 bg-transparent border border-dashed border-zinc-700"
            >
              <View className="w-12 h-12 rounded-full items-center justify-center mb-2 bg-zinc-800/50">
                <Feather name="plus" size={20} color="#71717A" />
              </View>
              <Text className="text-xs text-center font-medium text-zinc-500" numberOfLines={1}>
                Add New
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>

        {/* Note Input */}
        <Animated.View
          className="mb-4"
          style={{ transform: [{ translateX: noteShakeAnim }] }}
        >
          <TextInput
            placeholder="What was this for?"
            placeholderTextColor={noteError ? "#ef4444" : "#71717A"}
            value={note}
            onChangeText={(text) => {
              setNote(text);
              if (noteError) setNoteError(false);
            }}
            className={`bg-zinc-900 text-white text-lg rounded-2xl px-5 py-4 font-medium border ${noteError ? 'border-red-500' : 'border-transparent'}`}
          />
        </Animated.View>
      </ScrollView>

      {/* Bottom Block: Keypad fixed strictly to bottom */}
      <View className="pb-8 pt-2">
        <NumberPad
          onKeyPress={handleKeyPress}
          onDelete={handleDelete}
          onSubmit={handleSubmit}
          submitColor={type === 'income' ? 'bg-emerald-500' : 'bg-white'}
          submitLabel={type === 'income' ? 'Add Income' : 'Add Expense'}
        />
      </View>
    </View>
  );
}
