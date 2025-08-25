import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { Card } from '../../src/components/ui/Card';
import { COLORS, SPACING, TYPOGRAPHY } from '../../src/constants';

export default function LoginScreen() {
  const { login, isLoading, error } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    try {
      await login({
        email: formData.email,
        password: formData.password,
        rememberMe: formData.rememberMe,
      });
    } catch (error) {
      Alert.alert('Login Failed', 'Please check your credentials and try again.');
    }
  };

  const handleDemoLogin = async () => {
    setFormData({
      email: 'demo@tradex.com',
      password: 'demo123',
      rememberMe: false,
    });
    
    try {
      await login({
        email: 'demo@tradex.com',
        password: 'demo123',
        rememberMe: false,
      });
    } catch (error) {
      Alert.alert('Demo Login Failed', 'Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={styles.logoText}>TradeX</Text>
            <Text style={styles.welcomeText}>Welcome back!</Text>
            <Text style={styles.subtitle}>Sign in to continue trading</Text>
          </View>

          <Card style={styles.formCard} padding="lg">
            <Input
              label="Email Address"
              placeholder="Enter your email"
              value={formData.email}
              onChangeText={(email) => setFormData({ ...formData, email })}
              keyboardType="email-address"
              autoCapitalize="none"
              leftIcon="mail"
              error={errors.email}
              required
            />

            <Input
              label="Password"
              placeholder="Enter your password"
              value={formData.password}
              onChangeText={(password) => setFormData({ ...formData, password })}
              secureTextEntry
              error={errors.password}
              required
            />

            {error && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <Button
              title="Sign In"
              variant="primary"
              size="lg"
              fullWidth
              loading={isLoading}
              onPress={handleLogin}
              style={styles.loginButton}
            />

            <Button
              title="Try Demo Account"
              variant="ghost"
              size="md"
              fullWidth
              onPress={handleDemoLogin}
              icon={<Ionicons name="play-circle" size={20} color={COLORS.primary[500]} />}
              iconPosition="left"
              style={styles.demoButton}
            />
          </Card>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Don't have an account?{' '}
              <Text
                style={styles.linkText}
                onPress={() => router.push('/(auth)/signup')}
              >
                Sign up
              </Text>
            </Text>

            <Text style={styles.demoNotice}>
              This is a demo app with simulated trading. No real money or cryptocurrency is involved.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark[950],
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginTop: SPACING['3xl'],
    marginBottom: SPACING['3xl'],
  },
  logoText: {
    ...TYPOGRAPHY['4xl'],
    color: COLORS.primary[500],
    fontWeight: 'bold',
    marginBottom: SPACING.lg,
  },
  welcomeText: {
    ...TYPOGRAPHY['2xl'],
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[400],
    textAlign: 'center',
  },
  formCard: {
    marginBottom: SPACING.xl,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
    padding: SPACING.sm,
    backgroundColor: COLORS.danger + '10',
    borderRadius: 8,
  },
  errorText: {
    ...TYPOGRAPHY.sm,
    color: COLORS.danger,
    marginLeft: SPACING.xs,
    flex: 1,
  },
  loginButton: {
    marginTop: SPACING.md,
  },
  demoButton: {
    marginTop: SPACING.sm,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  footerText: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[400],
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  linkText: {
    color: COLORS.primary[500],
    fontWeight: '600',
  },
  demoNotice: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[500],
    textAlign: 'center',
    fontStyle: 'italic',
    paddingHorizontal: SPACING.lg,
  },
});