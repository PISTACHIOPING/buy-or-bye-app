import AsyncStorage from '@react-native-async-storage/async-storage';
import { ReactNode, createContext, useContext, useEffect, useState } from 'react';

type UserData = Record<string, unknown> | null;

type AuthContextValue = {
  token: string | null;
  user: UserData;
  isLoggedIn: boolean;
  login: (newToken: string, userData?: UserData) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserData>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const loadStoredAuth = async () => {
      try {
        const [storedToken, storedUser] = await Promise.all([
          AsyncStorage.getItem('token'),
          AsyncStorage.getItem('user'),
        ]);
        if (storedToken) {
          setToken(storedToken);
        }
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.warn('Failed to load stored auth state', error);
      } finally {
        setHydrated(true);
      }
    };
    loadStoredAuth();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const persistState = async () => {
      try {
        if (token) {
          await AsyncStorage.setItem('token', token);
        } else {
          await AsyncStorage.removeItem('token');
        }
        if (user) {
          await AsyncStorage.setItem('user', JSON.stringify(user));
        } else {
          await AsyncStorage.removeItem('user');
        }
      } catch (error) {
        console.warn('Failed to persist auth state', error);
      }
    };
    void persistState();
  }, [token, user, hydrated]);

  const login = async (newToken: string, userData: UserData = null) => {
    setToken(newToken);
    setUser(userData);
    try {
      await AsyncStorage.setItem('token', newToken);
      if (userData) {
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      } else {
        await AsyncStorage.removeItem('user');
      }
    } catch (error) {
      console.warn('Failed to persist login data', error);
    }
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    try {
      await AsyncStorage.multiRemove(['token', 'user']);
    } catch (error) {
      console.warn('Failed to clear auth data', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isLoggedIn: !!token,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
