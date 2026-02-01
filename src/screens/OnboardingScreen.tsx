import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
} from 'react-native';
import { Fingerprint } from 'lucide-react-native';
import { IdentityService } from '../api/identityService';
import { LexeraButton } from '../components/atoms/LexeraButton';
import { LexeraInput } from '../components/atoms/LexeraInput';
import { setRootHash } from '../utils/secureStore';

interface FormData {
  firstName: string;
  lastName: string;
  nationalId: string;
  email: string;
}

interface Props {
  navigation: any;
}

const showAlert = (title: string, message: string, onPress?: () => void) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}\n\n${message}`);
    onPress?.();
  } else {
    Alert.alert(title, message, onPress ? [{ text: 'OK', onPress }] : []);
  }
};

export default function OnboardingScreen({ navigation }: Props) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<FormData>({
    firstName: '',
    lastName: '',
    nationalId: '',
    email: '',
  });

  const updateField = (field: keyof FormData, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    if (!form.firstName || !form.nationalId) {
      showAlert(
        'Required Fields',
        'Please enter at least your name and National ID.',
      );
      return;
    }

    setLoading(true);
    try {
      const result = await IdentityService.registerIdentity(form);
      await setRootHash(result.hash);

      showAlert(
        'Identity Anchored',
        'Your deterministic identity hash has been generated successfully.',
        () => navigation.navigate('Wallet'),
      );
    } catch (error: any) {
      showAlert(
        'Connection Failed',
        error?.message || 'Could not reach Lexera server.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.iconCircle}>
            <Fingerprint color="#4f46e5" size={40} />
          </View>
          <Text style={styles.title}>Secure Onboarding</Text>
          <Text style={styles.subtitle}>
            Enter your details to generate your unique, privacy-preserving
            identity anchor.
          </Text>
        </View>

        <View style={styles.formCard}>
          <LexeraInput
            label="First Name"
            placeholder="John"
            value={form.firstName}
            onChangeText={t => updateField('firstName', t)}
          />
          <LexeraInput
            label="Last Name"
            placeholder="Doe"
            value={form.lastName}
            onChangeText={t => updateField('lastName', t)}
          />
          <LexeraInput
            label="National ID / Passport"
            placeholder="RT-882910"
            value={form.nationalId}
            onChangeText={t => updateField('nationalId', t)}
          />
          <LexeraInput
            label="Email Address"
            placeholder="john.doe@example.com"
            keyboardType="email-address"
            value={form.email}
            onChangeText={t => updateField('email', t)}
          />

          <View style={styles.spacer} />

          <LexeraButton
            title="Generate Identity Hash"
            onPress={handleRegister}
            loading={loading}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f8fafc',
    flex: 1,
  },
  formCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    elevation: 2,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  iconCircle: {
    alignItems: 'center',
    backgroundColor: '#eef2ff',
    borderRadius: 40,
    height: 80,
    justifyContent: 'center',
    marginBottom: 16,
    width: 80,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 60,
  },
  spacer: {
    height: 12,
  },
  subtitle: {
    color: '#64748b',
    fontSize: 14,
    textAlign: 'center',
  },
  title: {
    color: '#1e293b',
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
});
