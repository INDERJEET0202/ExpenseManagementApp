import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '../lib/supabase';
import { salesforce } from '../lib/salesforce';

export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon_name: string;
  hex_color: string;
}

export interface Transaction {
  id: string;
  created_at: string;
  date: string;
  amount: number;
  type: TransactionType;
  category_id: string | null;
  note: string;
  synced?: boolean; // Offline-first property
}

export interface Budget {
  id: string;
  monthly_limit: number;
  start_date: string;
}

export interface UserFlow {
  email: string | null;
  firstName: string;
  lastName: string;
  isAuthenticated: boolean;
}

interface FinanceState {
  transactions: Transaction[];
  categories: Category[];
  budget: Budget | null;
  user: UserFlow;
  addTransaction: (tx: Omit<Transaction, 'id' | 'created_at' | 'synced'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  setBudget: (budget: Budget) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, updates: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  markSynced: (id: string) => void;
  setUser: (updates: Partial<UserFlow>) => void;
  logout: () => void;
  fetchCloudData: () => Promise<void>;
}

function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export const useFinanceStore = create<FinanceState>()(
  persist(
    (set) => ({
      transactions: [],
      categories: [
        { id: '11111111-1111-4111-8111-111111111111', name: 'Groceries', type: 'expense', icon_name: 'shopping-cart', hex_color: '#10B981' },
        { id: '22222222-2222-4222-8222-222222222222', name: 'Dining', type: 'expense', icon_name: 'coffee', hex_color: '#F59E0B' },
        { id: '33333333-3333-4333-8333-333333333333', name: 'Transport', type: 'expense', icon_name: 'navigation', hex_color: '#3B82F6' },
        { id: '44444444-4444-4444-8444-444444444444', name: 'Housing', type: 'expense', icon_name: 'home', hex_color: '#8B5CF6' },
        { id: '55555555-5555-4555-8555-555555555555', name: 'Utilities', type: 'expense', icon_name: 'zap', hex_color: '#EF4444' },
        { id: '66666666-6666-4666-8666-666666666666', name: 'Shopping', type: 'expense', icon_name: 'shopping-bag', hex_color: '#EC4899' },
        { id: '77777777-7777-4777-8777-777777777777', name: 'Salary', type: 'income', icon_name: 'briefcase', hex_color: '#10B981' },
        { id: '88888888-8888-4888-8888-888888888888', name: 'Bonus', type: 'income', icon_name: 'gift', hex_color: '#F59E0B' },
        { id: '99999999-9999-4999-8999-999999999999', name: 'Investment', type: 'income', icon_name: 'trending-up', hex_color: '#3B82F6' }
      ],
      budget: null,
      user: {
        email: null,
        firstName: '',
        lastName: '',
        isAuthenticated: false
      },
      
      addTransaction: async (tx) => {
        const newTx = {
          ...tx,
          id: generateId(),
          created_at: new Date().toISOString(),
          synced: false
        } as Transaction;

        // Optimistic UI update
        set((state) => ({ transactions: [newTx, ...state.transactions] }));

        // Cloud sync injection
        const { data: { session } } = await supabase.auth.getSession();
        let supabaseSuccess = false;

        if (session?.user) {
          const { error } = await supabase.from('transactions').insert({
            id: newTx.id,
            user_id: session.user.id,
            date: newTx.date,
            amount: newTx.amount,
            type: newTx.type,
            category_id: newTx.category_id,
            note: newTx.note
          });
          
          if (!error) {
            supabaseSuccess = true;
          } else {
            console.error('Supabase Insert Error (Transactions):', error);
          }
        }

        try {
          await salesforce.upsertTransaction(newTx);
          if (supabaseSuccess) {
            set((state) => ({
              transactions: state.transactions.map((t) => 
                t.id === newTx.id ? { ...t, synced: true } : t
              )
            }));
          }
        } catch (error) {
          console.error("Salesforce Insert Error:", error);
        }
      },
      
      updateTransaction: async (id, updates) => {
        set((state) => ({
          transactions: state.transactions.map((tx) => 
            tx.id === id ? { ...tx, ...updates, synced: false } : tx
          )
        }));
        
        await supabase.from('transactions').update({
          ...updates
        }).eq('id', id);

        // Fetch local tx to send the entire object to Salesforce
        const { transactions } = useFinanceStore.getState();
        const updatedTx = transactions.find(t => t.id === id);
        if (updatedTx) {
          try {
            await salesforce.upsertTransaction(updatedTx);
          } catch(e) {
            console.error('Salesforce Update Error:', e);
          }
        }
      },
      
      deleteTransaction: async (id) => {
        set((state) => ({
          transactions: state.transactions.filter((tx) => tx.id !== id)
        }));
        await supabase.from('transactions').delete().eq('id', id);
        try {
          await salesforce.deleteTransaction(id);
        } catch (e) {
          console.error('Salesforce Delete Error:', e);
        }
      },
      
      setBudget: (budget) => set({ budget }),
      addCategory: async (cat) => {
        const newCat = { ...cat, id: generateId() };
        set((state) => ({ categories: [...state.categories, newCat] }));

        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
           await supabase.from('categories').insert({
              id: newCat.id,
              user_id: session.user.id,
              name: newCat.name,
              type: newCat.type,
              icon_name: newCat.icon_name,
              hex_color: newCat.hex_color
           });
        }

        try {
          await salesforce.upsertCategory(newCat);
        } catch (e) {
          console.error('Salesforce Category Insert Error:', e);
        }
      },
      
      updateCategory: (id, updates) => set((state) => ({
        categories: state.categories.map((cat) => 
          cat.id === id ? { ...cat, ...updates } : cat
        )
      })),
      
      deleteCategory: (id) => set((state) => ({
        categories: state.categories.filter((cat) => cat.id !== id)
      })),
      
      markSynced: (id) => set((state) => ({
        transactions: state.transactions.map((tx) => 
          tx.id === id ? { ...tx, synced: true } : tx
        )
      })),
      
      setUser: (updates) => set((state) => ({
        user: { ...state.user, ...updates }
      })),
      
      logout: () => set((state) => ({
        user: { email: null, firstName: '', lastName: '', isAuthenticated: false },
        transactions: [] // Optional: clear offline private data on logout
      })),

      fetchCloudData: async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) return;

        const { data: txs } = await supabase
          .from('transactions')
          .select('*')
          .order('date', { ascending: false });
          
        if (txs) {
          // Map postgres returns cleanly to native Transaction interfaces
          const mappedTxs: Transaction[] = txs.map((t: any) => ({
            id: t.id,
            created_at: t.created_at,
            date: t.date,
            amount: Number(t.amount),
            type: t.type,
            category_id: t.category_id,
            note: t.note,
            synced: true
          }));

          set((state) => {
            // Keep completely unsynced transactions that aren't in the cloud yet
            const cloudIds = new Set(mappedTxs.map((t) => t.id));
            const offlineTxs = state.transactions.filter((t) => !t.synced && !cloudIds.has(t.id));
            
            // Sort merged transactions by date descending
            const mergedTxs = [...offlineTxs, ...mappedTxs].sort(
              (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
            );

            return { transactions: mergedTxs };
          });
        }

        const { data: cats } = await supabase.from('categories').select('*');
        if (cats && cats.length > 0) {
           const mappedCats: Category[] = cats.map((c: any) => ({
             id: c.id,
             name: c.name,
             type: c.type,
             icon_name: c.icon_name,
             hex_color: c.hex_color
           }));
           
           // Merge custom cloud categories safely to avoid duplicate key rendering errors on multiple fetches
           set((state) => {
             const cloudIds = new Set(mappedCats.map((c) => c.id));
             const uniqueLocalCats = state.categories.filter((c) => !cloudIds.has(c.id));
             
             return { categories: [...uniqueLocalCats, ...mappedCats] };
           });
        }
      }
    }),
    {
      name: 'lumina-finance-storage-v4',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
