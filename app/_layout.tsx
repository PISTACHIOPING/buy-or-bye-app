import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";
import { useMemo } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/use-color-scheme";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const theme = useMemo(
    () => (colorScheme === "dark" ? DarkTheme : DefaultTheme),
    [colorScheme],
  );

  return (
    <AuthProvider>
      <SafeAreaProvider>
        <ThemeProvider value={theme}>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="quiz" />
            <Stack.Screen name="result" />
            <Stack.Screen name="analysis" />
            <Stack.Screen name="dashboard" />
            <Stack.Screen name="ledger" />
            <Stack.Screen name="chatbot" />
            <Stack.Screen name="mypage" />
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="password-reset" />
            <Stack.Screen name="logout-complete" />
            <Stack.Screen name="session-expired" />
            <Stack.Screen name="fixed-expense" />
            <Stack.Screen name="confirm-action" />
            <Stack.Screen name="goal-edit" />
            <Stack.Screen name="error-report" />
          </Stack>
          <StatusBar style="auto" />
        </ThemeProvider>
      </SafeAreaProvider>
    </AuthProvider>
  );
}
