import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import LoginScreen from "../../screen/auth/login";
import SignUpScreen from "../../screen/auth/signUp";

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
};

const Stack = createStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: false, // hide default header
        gestureEnabled: true, // enable swipe back
      }}
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="SignUp" component={SignUpScreen} />
    </Stack.Navigator>
  );
}
