import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'financialData';

export type FinancialData = {
  gender: '' | 'male' | 'female';
  age: string;
  realEstateValue: string;
  loanAmount: string;
  depositAmount: string;
  otherInvestments: string;
  monthlyIncome: string;
  investmentIncome: string;
  allowanceIncome: string;
  otherIncome: string;
  foodExpense: string;
  shoppingExpense: string;
  transportExpense: string;
  housingExpense: string;
  cultureExpense: string;
  dailyGoodsExpense: string;
  otherExpense: string;
};

export const initialFinancialData: FinancialData = {
  gender: '',
  age: '',
  realEstateValue: '',
  loanAmount: '',
  depositAmount: '',
  otherInvestments: '',
  monthlyIncome: '',
  investmentIncome: '',
  allowanceIncome: '',
  otherIncome: '',
  foodExpense: '',
  shoppingExpense: '',
  transportExpense: '',
  housingExpense: '',
  cultureExpense: '',
  dailyGoodsExpense: '',
  otherExpense: '',
};

export const saveFinancialData = async (data: FinancialData) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to store financial data:', error);
  }
};

export const loadFinancialData = async (): Promise<FinancialData | null> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    if (!stored) return null;
    return JSON.parse(stored) as FinancialData;
  } catch (error) {
    console.warn('Failed to load financial data:', error);
    return null;
  }
};
