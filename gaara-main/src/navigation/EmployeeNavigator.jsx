import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text, View, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';

import EmployeeDashboard from '../screens/employee/EmployeeDashboard';
import CheckInOutScreen from '../screens/employee/CheckInOutScreen';
import AttendanceHistoryScreen from '../screens/employee/AttendanceHistoryScreen';
import LeaveRequestScreen from '../screens/employee/LeaveRequestScreen';
import LeaveStatusScreen from '../screens/employee/LeaveStatusScreen';
import ProfileScreen from '../screens/employee/ProfileScreen';
import NotificationsScreen from '../screens/employee/NotificationsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabIcon({ emoji, focused, color }) {
  return (
    <View style={[styles.tabIcon, focused && styles.tabIconActive]}>
      <Text style={{ fontSize: 20 }}>{emoji}</Text>
    </View>
  );
}

function HomeTabs() {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.navBg,
          borderTopColor: colors.navBorder,
          height: 64,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      }}
    >
      <Tab.Screen name="Home" component={EmployeeDashboard}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon emoji="🏠" focused={focused} color={color} />, tabBarLabel: 'Home' }} />
      <Tab.Screen name="Attendance" component={AttendanceHistoryScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon emoji="📋" focused={focused} color={color} />, tabBarLabel: 'Attendance' }} />
      <Tab.Screen name="Leave" component={LeaveStatusScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon emoji="🏖️" focused={focused} color={color} />, tabBarLabel: 'Leave' }} />
      <Tab.Screen name="Profile" component={ProfileScreen}
        options={{ tabBarIcon: ({ focused, color }) => <TabIcon emoji="👤" focused={focused} color={color} />, tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function EmployeeNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="EmployeeTabs" component={HomeTabs} />
      <Stack.Screen name="CheckInOut" component={CheckInOutScreen} />
      <Stack.Screen name="LeaveRequest" component={LeaveRequestScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  tabIcon: { alignItems: 'center', justifyContent: 'center', width: 36, height: 28 },
  tabIconActive: {},
});
