import React, { useState } from 'react';
import { Alert, Platform } from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { deleteRootHash } from '../../utils/secureStore';
import { LexeraButton } from './LexeraButton';

export const LogoutButton = () => {
  const navigation = useNavigation();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const performLogout = async () => {
    setIsLoggingOut(true);
    try {
      await deleteRootHash();

      // Reset stack to prevent back-navigation into protected routes
      navigation.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'Onboarding' }],
        }),
      );
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Failed to logout properly');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const handleLogoutPress = () => {
    const title = 'Log Out';
    const message =
      'This will delete your Identity Anchor from this device. Are you sure?';

    if (Platform.OS === 'web') {
      if (window.confirm(`${title}\n\n${message}`)) {
        performLogout();
      }
    } else {
      Alert.alert(title, message, [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: performLogout,
        },
      ]);
    }
  };

  return (
    <LexeraButton
      title="Logout"
      onPress={handleLogoutPress}
      variant="error"
      loading={isLoggingOut}
    />
  );
};
