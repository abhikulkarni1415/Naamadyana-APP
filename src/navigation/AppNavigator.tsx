import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { COLORS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';

// Import Screens
import { SplashOnboardingScreen } from '../screens/SplashOnboardingScreen';
import { LanguageSelectScreen } from '../screens/LanguageSelectScreen';
import { AuthProfileScreen } from '../screens/AuthProfileScreen';
import { CounterDashboardScreen } from '../screens/CounterDashboardScreen';
import { CampaignSatsangScreen } from '../screens/CampaignSatsangScreen';
import { HistoryFamilyScreen } from '../screens/HistoryFamilyScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { SpiritualContentScreen } from '../screens/SpiritualContentScreen';
import { UserProfileScreen } from '../screens/UserProfileScreen';
import { FamilyProfilesScreen } from '../screens/FamilyProfilesScreen';
import { AdminDashboardScreen } from '../screens/AdminDashboardScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Consolidated 4 Spacious Primary Bottom Tabs (Requirement #3)
function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.primary },
        headerTintColor: COLORS.textWhite,
        headerTitleStyle: { fontWeight: 'bold' },
        tabBarActiveTintColor: COLORS.primaryDark,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.bgCard,
          borderTopWidth: 1.5,
          borderTopColor: COLORS.gold,
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
      }}
    >
      {/* TAB 1: Counter Dashboard */}
      <Tab.Screen
        name="CounterDashboard"
        component={CounterDashboardScreen}
        options={{
          headerShown: false,
          title: 'जप मोजा',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📿</Text>,
        }}
      />

      {/* TAB 2: Campaign & Satsang Events */}
      <Tab.Screen
        name="CampaignSatsang"
        component={CampaignSatsangScreen}
        options={{
          title: 'मोहीम व सत्संग',
          headerTitle: '१५ कोटी मोहीम व सत्संग कार्यक्रम',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>🚩</Text>,
        }}
      />

      {/* TAB 3: History Log & Family Members */}
      <Tab.Screen
        name="HistoryFamily"
        component={HistoryFamilyScreen}
        options={{
          title: 'इतिहास व कुटुंब',
          headerTitle: 'जप इतिहास व कुटुंब प्रोफाइल',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>📜</Text>,
        }}
      />

      {/* TAB 4: Settings & Wisdom */}
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'सेटिंग्ज',
          headerTitle: 'सेटिंग्ज व भाषा',
          tabBarIcon: () => <Text style={{ fontSize: 20 }}>⚙️</Text>,
        }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingSymbol}>🚩</Text>
        <Text style={styles.loadingText}>॥ श्री राम ॥</Text>
      </View>
    );
  }

  return (
    <Stack.Navigator
      initialRouteName={user ? 'MainTabs' : 'SplashOnboarding'}
      screenOptions={{ headerShown: false }}
    >
      <Stack.Screen name="SplashOnboarding" component={SplashOnboardingScreen} />
      <Stack.Screen name="LanguageSelect" component={LanguageSelectScreen} />
      <Stack.Screen name="AuthProfile" component={AuthProfileScreen} />
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />

      {/* Additional Stack Screens */}
      <Stack.Screen
        name="SpiritualContent"
        component={SpiritualContentScreen}
        options={{
          headerShown: true,
          title: 'दहा नाम-अपराध व नाम-महिमा',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.textWhite,
        }}
      />
      <Stack.Screen
        name="UserProfile"
        component={UserProfileScreen}
        options={{
          headerShown: true,
          title: 'माझी प्रोफाइल',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.textWhite,
        }}
      />
      <Stack.Screen
        name="FamilyProfiles"
        component={FamilyProfilesScreen}
        options={{
          headerShown: true,
          title: 'कुटुंब प्रोफाइल',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.textWhite,
        }}
      />
      <Stack.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{
          headerShown: true,
          title: 'प्रशासक डॅशबोर्ड',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.textWhite,
        }}
      />
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingSymbol: {
    fontSize: 54,
    marginBottom: 12,
  },
  loadingText: {
    color: COLORS.textWhite,
    fontSize: 22,
    fontWeight: 'bold',
  },
});
