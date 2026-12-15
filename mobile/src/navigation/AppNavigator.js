import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import ImportLogsScreen from '../screens/ImportLogsScreen';
import PreAnalysisScreen from '../screens/PreAnalysisScreen';
import HistoryScreen from '../screens/HistoryScreen';
import ResultsScreen from '../screens/ResultsScreen';
import ChronologyScreen from '../screens/ChronologyScreen';
import AlertDetailScreen from '../screens/AlertDetailScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
        />

        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
        />

        <Stack.Screen
          name="ImportLogs"
          component={ImportLogsScreen}
        />

        <Stack.Screen
          name="PreAnalysis"
          component={PreAnalysisScreen}
        />

        <Stack.Screen
          name="History"
          component={HistoryScreen}
        />

        <Stack.Screen
          name="Results"
          component={ResultsScreen}
        />

        <Stack.Screen
          name="Chronology"
          component={ChronologyScreen}
        />

        <Stack.Screen
          name="AlertDetail"
          component={AlertDetailScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
