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
import ScreenFrame from '../components/ScreenFrame';

function DashboardRoute(props) {
  return <ScreenFrame {...props} activeRoute="Dashboard"><DashboardScreen {...props} /></ScreenFrame>;
}

function ImportRoute(props) {
  return <ScreenFrame {...props} activeRoute="ImportLogs"><ImportLogsScreen {...props} /></ScreenFrame>;
}

function PreAnalysisRoute(props) {
  return <ScreenFrame {...props} activeRoute="ImportLogs"><PreAnalysisScreen {...props} /></ScreenFrame>;
}

function HistoryRoute(props) {
  return <ScreenFrame {...props} activeRoute="History"><HistoryScreen {...props} /></ScreenFrame>;
}

function ResultsRoute(props) {
  return <ScreenFrame {...props} activeRoute="Dashboard"><ResultsScreen {...props} /></ScreenFrame>;
}

function ChronologyRoute(props) {
  return <ScreenFrame {...props} activeRoute="Chronology"><ChronologyScreen {...props} /></ScreenFrame>;
}

function AlertDetailRoute(props) {
  return <ScreenFrame {...props} activeRoute="Chronology"><AlertDetailScreen {...props} /></ScreenFrame>;
}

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
          component={DashboardRoute}
        />

        <Stack.Screen
          name="ImportLogs"
          component={ImportRoute}
        />

        <Stack.Screen
          name="PreAnalysis"
          component={PreAnalysisRoute}
        />

        <Stack.Screen
          name="History"
          component={HistoryRoute}
        />

        <Stack.Screen
          name="Results"
          component={ResultsRoute}
        />

        <Stack.Screen
          name="Chronology"
          component={ChronologyRoute}
        />

        <Stack.Screen
          name="AlertDetail"
          component={AlertDetailRoute}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
