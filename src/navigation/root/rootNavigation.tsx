import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import AuthStack from "../auth/stack";
import MainStack from "../main/stack";

export default function RootNavigation() {
  // For now, just a boolean. Later, replace with Zustand/Redux/auth context
  const isAuthenticated: boolean = true;

  return (
    <NavigationContainer>
      {isAuthenticated ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
