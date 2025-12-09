import React from "react";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "react-native";
import RootNavigation from "./src/navigation/root/rootNavigation";

export default function App() {
  const colorScheme = useColorScheme();

  return (
    <>
      <StatusBar style={colorScheme === "light" ? "light" : "dark"} />
      <RootNavigation />
    </>
  );
}
