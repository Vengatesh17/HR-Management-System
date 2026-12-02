import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';
import { useTheme } from '../context/ThemeContext';

import AdminDashboard from '../screens/admin/AdminDashboard';
import EmployeeManagementScreen from '../screens/admin/EmployeeManagementScreen';
import DepartmentManagementScreen from '../screens/admin/DepartmentManagementScreen';
import LeaveManagementScreen from '../screens/admin/LeaveManagementScreen';
import AttendanceReportsScreen from '../screens/admin/AttendanceReportsScreen';
import HolidayManagementScreen from '../screens/admin/HolidayManagementScreen';
import NotificationCenterScreen from '../screens/admin/NotificationCenterScreen';
import AuditLogsScreen from '../screens/admin/AuditLogsScreen';
import CompanySettingsScreen from '../screens/admin/CompanySettingsScreen';
import SalaryManagementScreen from '../screens/admin/SalaryManagementScreen';
import ProfileScreen from '../screens/employee/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AdminTabs() {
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
      <Tab.Screen name="AdminHome" component={AdminDashboard} options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>🏠</Text>, tabBarLabel: 'Dashboard' }} />
      <Tab.Screen name="Employees" component={EmployeeManagementScreen} options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>👥</Text>, tabBarLabel: 'Employees' }} />
      <Tab.Screen name="LeaveManagement" component={LeaveManagementScreen} options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>📋</Text>, tabBarLabel: 'Leaves' }} />
      <Tab.Screen name="AdminProfile" component={ProfileScreen} options={{ tabBarIcon: () => <Text style={{ fontSize: 20 }}>👤</Text>, tabBarLabel: 'Profile' }} />
    </Tab.Navigator>
  );
}

export default function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminTabs" component={AdminTabs} />
      <Stack.Screen name="EmployeeManagement" component={EmployeeManagementScreen} />
      <Stack.Screen name="DepartmentManagement" component={DepartmentManagementScreen} />
      <Stack.Screen name="AttendanceReports" component={AttendanceReportsScreen} />
      <Stack.Screen name="HolidayManagement" component={HolidayManagementScreen} />
      <Stack.Screen name="NotificationCenter" component={NotificationCenterScreen} />
      <Stack.Screen name="AuditLogs" component={AuditLogsScreen} />
      <Stack.Screen name="CompanySettings" component={CompanySettingsScreen} />
      <Stack.Screen name="SalaryManagement" component={SalaryManagementScreen} />
    </Stack.Navigator>
  );
}
