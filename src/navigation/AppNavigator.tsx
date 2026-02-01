import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import OnboardingScreen from '../screens/OnboardingScreen';
import WalletScreen from '../screens/WalletScreen';
import { getRootHash } from '../utils/secureStore';
import { LogoutButton } from '../components/atoms/LogoutButton';

export type RootStackParamList = {
  Onboarding: undefined;
  Wallet: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasIdentity, setHasIdentity] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const savedHash = await getRootHash();
        setHasIdentity(!!savedHash);
      } catch (e) {
        console.error('Initial auth check failed:', e);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4f46e5" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        id={"root"}
        initialRouteName={hasIdentity ? 'Wallet' : 'Onboarding'}
        screenOptions={{
          headerStyle: { backgroundColor: '#f8fafc' },
          headerShadowVisible: false,
          headerTitleStyle: styles.headerTitle,
          headerTitleAlign: 'center',
          headerBackVisible: false, // Prevents swiping back to Onboarding after login
        }}>
        <Stack.Screen
          name="Onboarding"
          component={OnboardingScreen}
          options={{ title: 'Identity Anchor' }}
        />
        <Stack.Screen
          name="Wallet"
          component={WalletScreen}
          options={{
            title: 'My Digital Wallet',
            headerRight: () => <LogoutButton />,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  headerTitle: {
    fontWeight: 'bold',
    color: '#1e293b',
    fontSize: 18,
  },
});
