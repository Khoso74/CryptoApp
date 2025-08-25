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

export default function SignupScreen() {
  const { signup, isLoading, error } = useAuth();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Password must contain uppercase, lowercase, and number';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreeToTerms) {
      newErrors.agreeToTerms = 'You must agree to the terms and conditions';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    try {
      await signup({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        agreeToTerms: formData.agreeToTerms,
      });
    } catch (error) {
      Alert.alert('Signup Failed', 'Please check your information and try again.');
    }
  };

  const getPasswordStrength = () => {
    const password = formData.password;
    if (password.length === 0) return { strength: 0, label: '', color: COLORS.dark[600] };
    
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z\d]/.test(password)) strength++;

    const labels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
    const colors = [COLORS.danger, COLORS.danger, COLORS.warning, COLORS.success, COLORS.success];
    
    return {
      strength: (strength / 5) * 100,
      label: labels[Math.min(strength - 1, 4)] || 'Very Weak',
      color: colors[Math.min(strength - 1, 4)] || COLORS.danger,
    };
  };

  const passwordStrength = getPasswordStrength();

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
            <Text style={styles.welcomeText}>Create Account</Text>
            <Text style={styles.subtitle}>Start your crypto trading journey</Text>
          </View>

          <Card style={styles.formCard} padding="lg">
            <View style={styles.nameRow}>
              <Input
                label="First Name"
                placeholder="John"
                value={formData.firstName}
                onChangeText={(firstName) => setFormData({ ...formData, firstName })}
                error={errors.firstName}
                style={[styles.nameInput, { marginRight: SPACING.sm }]}
                required
              />
              <Input
                label="Last Name"
                placeholder="Doe"
                value={formData.lastName}
                onChangeText={(lastName) => setFormData({ ...formData, lastName })}
                error={errors.lastName}
                style={[styles.nameInput, { marginLeft: SPACING.sm }]}
                required
              />
            </View>

            <Input
              label="Email Address"
              placeholder="john@example.com"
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
              placeholder="Create a strong password"
              value={formData.password}
              onChangeText={(password) => setFormData({ ...formData, password })}
              secureTextEntry
              error={errors.password}
              required
            />

            {formData.password.length > 0 && (
              <View style={styles.passwordStrength}>
                <View style={styles.strengthBar}>
                  <View
                    style={[
                      styles.strengthFill,
                      {
                        width: `${passwordStrength.strength}%`,
                        backgroundColor: passwordStrength.color,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.strengthLabel, { color: passwordStrength.color }]}>
                  {passwordStrength.label}
                </Text>
              </View>
            )}

            <Input
              label="Confirm Password"
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChangeText={(confirmPassword) => setFormData({ ...formData, confirmPassword })}
              secureTextEntry
              error={errors.confirmPassword}
              required
            />

            {error && (
              <View style={styles.errorContainer}>
                <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            <View style={styles.termsContainer}>
              <Button
                title=""
                variant="ghost"
                size="sm"
                onPress={() => setFormData({ ...formData, agreeToTerms: !formData.agreeToTerms })}
                icon={
                  <Ionicons
                    name={formData.agreeToTerms ? 'checkbox' : 'square-outline'}
                    size={20}
                    color={formData.agreeToTerms ? COLORS.primary[500] : COLORS.dark[400]}
                  />
                }
                style={styles.checkbox}
              />
              <Text style={styles.termsText}>
                I agree to the{' '}
                <Text style={styles.linkText}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={styles.linkText}>Privacy Policy</Text>
              </Text>
            </View>
            {errors.agreeToTerms && (
              <Text style={styles.fieldError}>{errors.agreeToTerms}</Text>
            )}

            <Button
              title="Create Account"
              variant="primary"
              size="lg"
              fullWidth
              loading={isLoading}
              onPress={handleSignup}
              style={styles.signupButton}
            />
          </Card>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Already have an account?{' '}
              <Text
                style={styles.linkText}
                onPress={() => router.push('/(auth)/login')}
              >
                Sign in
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
    marginTop: SPACING.xl,
    marginBottom: SPACING.xl,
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
  nameRow: {
    flexDirection: 'row',
    marginBottom: -SPACING.md,
  },
  nameInput: {
    flex: 1,
  },
  passwordStrength: {
    marginTop: -SPACING.sm,
    marginBottom: SPACING.md,
  },
  strengthBar: {
    height: 4,
    backgroundColor: COLORS.dark[700],
    borderRadius: 2,
    marginBottom: SPACING.xs,
  },
  strengthFill: {
    height: '100%',
    borderRadius: 2,
  },
  strengthLabel: {
    ...TYPOGRAPHY.xs,
    fontWeight: '500',
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  checkbox: {
    paddingRight: SPACING.sm,
    marginTop: -SPACING.xs,
  },
  termsText: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[300],
    flex: 1,
    lineHeight: 20,
  },
  fieldError: {
    ...TYPOGRAPHY.sm,
    color: COLORS.danger,
    marginTop: -SPACING.xs,
    marginBottom: SPACING.md,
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
  signupButton: {
    marginTop: SPACING.md,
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