import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'ledgerEntries';

export type LedgerEntry = {
  date: string; // YYYY-MM-DD
  type: 'income' | 'expense' | 'asset';
  amount: number;
  memo: string;
  category?: string;
  payment?: string;
};

export const loadLedgerEntries = async (): Promise<LedgerEntry[]> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed as LedgerEntry[];
  } catch (error) {
    console.warn('Failed to load ledger entries', error);
    return [];
  }
};

export const saveLedgerEntries = async (entries: LedgerEntry[]) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (error) {
    console.warn('Failed to save ledger entries', error);
  }
};
