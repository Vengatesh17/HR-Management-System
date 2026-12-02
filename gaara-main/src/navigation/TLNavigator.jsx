import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';

import TLDashboard from '../screens/tl/TLDashboard';
import TeamAttendanceScreen from '../screens/tl/TeamAttendanceScreen';
import LeaveApprovalsScreen from '../screens/tl/LeaveApprovalsScreen';
import TeamCalendarScreen from '../screens/tl/TeamCalendarScreen';
import TeamReportsScreen from '../screens/tl/TeamReportsScreen';
import TeamNotificationsScreen from '../screens/tl/TeamNotificationsScreen';
import ProfileScreen from '../screens/employee/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TLTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: colors.navBg, borderTopColor: colors.navBorder, height: 64, paddingBottom: 8, paddingTop: 4 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tab.Screen name="TLHome" component={TLDashboard} options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text>, tabBarLabel: 'Dashboard' }} />
      <Tab.Screen name="TeamAttendance" component={TeamAttendanceScreen} options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>📋</Text>, tabBarLabel: 'Team' }} />
      <Tab.Screen name="LeaveApprovals" component={LeaveApprovalsScreen} options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>✅</Text>, tabBarLabel: 'Approvals' }} />
      <Tab.Screen name="TLProfile" component={ProfileScreen} options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text>, tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function TLNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="TLTabs" component={TLTabs} />
      <Stack.Screen name="TeamCalendar" component={TeamCalendarScreen} />
      <Stack.Screen name="TeamReports" component={TeamReportsScreen} />
      <Stack.Screen name="TeamNotifications" component={TeamNotificationsScreen} />
    </Stack.Navigator>
  );
}
