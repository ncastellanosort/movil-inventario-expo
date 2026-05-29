import React from "react";
import { StatusBar } from "expo-status-bar";
import { AppProvider } from "./src/interface/hooks/AppContext";
import { AuthProvider } from "./src/interface/hooks/useAuth";
import AppNavigator from "./src/interface/navigation/AppNavigator";

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </AppProvider>
    </AuthProvider>
  );
}
