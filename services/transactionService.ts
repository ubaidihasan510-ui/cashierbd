import { Transaction, TransactionType, Budget, CategoryItem, DEFAULT_EXPENSE_CATEGORIES, DEFAULT_INCOME_CATEGORIES } from '../types';

// --- Local Storage Helpers with User Namespace ---

const getStorageKey = (userId: string, type: 'transactions' | 'budgets' | 'categories') => {
  return `cashier_data_${userId}_${type}`;
};

const getLocalData = (userId: string): Transaction[] => {
  try {
    const data = localStorage.getItem(getStorageKey(userId, 'transactions'));
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error parsing transactions", error);
    return [];
  }
};

const setLocalData = (userId: string, data: Transaction[]) => {
  localStorage.setItem(getStorageKey(userId, 'transactions'), JSON.stringify(data));
};

const getLocalBudgets = (userId: string): Budget[] => {
  try {
    const data = localStorage.getItem(getStorageKey(userId, 'budgets'));
    return data ? JSON.parse(data) : [];
  } catch (error) {
    return [];
  }
};

const setLocalBudgets = (userId: string, data: Budget[]) => {
  localStorage.setItem(getStorageKey(userId, 'budgets'), JSON.stringify(data));
};

const getLocalCategories = (userId: string): CategoryItem[] => {
  try {
    const key = getStorageKey(userId, 'categories');
    const data = localStorage.getItem(key);
    if (data) return JSON.parse(data);
    
    // Seed defaults if empty
    const defaults: CategoryItem[] = [
      ...DEFAULT_INCOME_CATEGORIES.map(name => ({ id: Math.random().toString(36), name, type: 'AY' as TransactionType })),
      ...DEFAULT_EXPENSE_CATEGORIES.map(name => ({ id: Math.random().toString(36), name, type: 'BAY' as TransactionType }))
    ];
    localStorage.setItem(key, JSON.stringify(defaults));
    return defaults;
  } catch (error) {
    return [];
  }
};

const setLocalCategories = (userId: string, data: CategoryItem[]) => {
  localStorage.setItem(getStorageKey(userId, 'categories'), JSON.stringify(data));
};

// --- Subscription / Listener Management ---

const txListeners: Record<string, Set<(data: Transaction[]) => void>> = {};
const budgetListeners: Record<string, Set<(data: Budget[]) => void>> = {};
const catListeners: Record<string, Set<(data: CategoryItem[]) => void>> = {};

const notifyTx = (userId: string) => {
  const data = getLocalData(userId);
  if (txListeners[userId]) {
    txListeners[userId].forEach(cb => cb(data));
  }
};

const notifyBudgets = (userId: string) => {
  const data = getLocalBudgets(userId);
  if (budgetListeners[userId]) {
    budgetListeners[userId].forEach(cb => cb(data));
  }
};

const notifyCats = (userId: string) => {
  const data = getLocalCategories(userId);
  if (catListeners[userId]) {
    catListeners[userId].forEach(cb => cb(data));
  }
};

// --- Transactions Service ---

export const subscribeToTransactions = (
  userId: string | null,
  onUpdate: (data: Transaction[]) => void,
  onError: (error: Error) => void
) => {
  if (!userId) return () => {};

  if (!txListeners[userId]) {
    txListeners[userId] = new Set();
  }
  
  txListeners[userId].add(onUpdate);
  
  // Initial load
  onUpdate(getLocalData(userId));

  return () => {
    if (txListeners[userId]) {
      txListeners[userId].delete(onUpdate);
    }
  };
};

export const addTransaction = async (userId: string | null, title: string, amount: number, type: TransactionType, category: string) => {
  if (!userId) return;
  
  const newTx: Transaction = {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
    title, amount, type, category, date: new Date().toISOString()
  };
  
  const currentData = getLocalData(userId);
  setLocalData(userId, [newTx, ...currentData]);
  notifyTx(userId);
};

export const deleteTransaction = async (userId: string | null, id: string) => {
  if (!userId) return;
  const currentData = getLocalData(userId);
  setLocalData(userId, currentData.filter(t => t.id !== id));
  notifyTx(userId);
};

// --- Budgets Service ---

export const subscribeToBudgets = (userId: string | null, onUpdate: (data: Budget[]) => void) => {
  if (!userId) return () => {};

  if (!budgetListeners[userId]) {
    budgetListeners[userId] = new Set();
  }
  budgetListeners[userId].add(onUpdate);
  onUpdate(getLocalBudgets(userId));

  return () => {
    if (budgetListeners[userId]) {
      budgetListeners[userId].delete(onUpdate);
    }
  };
};

export const saveBudget = async (userId: string | null, category: string, limit: number) => {
  if (!userId) return;
  const id = category.replace(/\s+/g, '-').toLowerCase();
  const budgets = getLocalBudgets(userId);
  const existingIndex = budgets.findIndex(b => b.category === category);
  
  if (existingIndex >= 0) {
    budgets[existingIndex].limit = limit;
  } else {
    budgets.push({ id, category, limit });
  }
  
  setLocalBudgets(userId, budgets);
  notifyBudgets(userId);
};

export const deleteBudget = async (userId: string | null, id: string) => {
  if (!userId) return;
  const budgets = getLocalBudgets(userId).filter(b => b.id !== id);
  setLocalBudgets(userId, budgets);
  notifyBudgets(userId);
};

// --- Categories Service ---

export const subscribeToCategories = (userId: string | null, onUpdate: (data: CategoryItem[]) => void) => {
  if (!userId) return () => {};

  if (!catListeners[userId]) {
    catListeners[userId] = new Set();
  }
  catListeners[userId].add(onUpdate);
  onUpdate(getLocalCategories(userId));

  return () => {
    if (catListeners[userId]) {
      catListeners[userId].delete(onUpdate);
    }
  };
};

export const addCategory = async (userId: string | null, name: string, type: TransactionType) => {
  if (!userId) return;
  const categories = getLocalCategories(userId);
  categories.push({ id: Date.now().toString(), name, type });
  setLocalCategories(userId, categories);
  notifyCats(userId);
};

export const deleteCategory = async (userId: string | null, id: string) => {
  if (!userId) return;
  const categories = getLocalCategories(userId).filter(c => c.id !== id);
  setLocalCategories(userId, categories);
  notifyCats(userId);
};