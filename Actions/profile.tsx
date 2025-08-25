import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { useApp } from '../../src/context/AppContext';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../../src/constants';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { theme, updateTheme } = useApp();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  const handleThemeToggle = () => {
    updateTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.profileImage}>
        <Text style={styles.profileInitials}>
          {user?.firstName?.charAt(0)}{user?.lastName?.charAt(0)}
        </Text>
      </View>
      <Text style={styles.profileName}>
        {user?.firstName} {user?.lastName}
      </Text>
      <Text style={styles.profileEmail}>{user?.email}</Text>
      <View style={styles.kycBadge}>
        <Ionicons
          name={user?.kycStatus === 'verified' ? 'checkmark-circle' : 'time'}
          size={16}
          color={user?.kycStatus === 'verified' ? COLORS.success : COLORS.warning}
        />
        <Text style={[
          styles.kycText,
          {
            color: user?.kycStatus === 'verified' ? COLORS.success : COLORS.warning
          }
        ]}>
          {user?.kycStatus === 'verified' ? 'Verified' : 'Pending Verification'}
        </Text>
      </View>
    </View>
  );

  const renderMenuItem = (
    icon: string,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    rightElement?: React.ReactNode
  ) => (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.menuItemLeft}>
        <View style={styles.menuIcon}>
          <Ionicons name={icon as any} size={24} color={COLORS.primary[500]} />
        </View>
        <View style={styles.menuItemContent}>
          <Text style={styles.menuItemTitle}>{title}</Text>
          {subtitle && (
            <Text style={styles.menuItemSubtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
      {rightElement || (
        <Ionicons name="chevron-forward" size={20} color={COLORS.dark[400]} />
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderHeader()}

        <Card style={styles.menuCard} padding="none">
          {renderMenuItem(
            'person',
            'Personal Information',
            'Update your profile details',
            () => {}
          )}
          {renderMenuItem(
            'shield-checkmark',
            'Security',
            'Password, 2FA, and security settings',
            () => {}
          )}
          {renderMenuItem(
            'document-text',
            'KYC Verification',
            user?.kycStatus === 'verified' ? 'Completed' : 'Complete your verification',
            () => {}
          )}
        </Card>

        <Card style={styles.menuCard} padding="none">
          {renderMenuItem(
            'notifications',
            'Notifications',
            'Manage your notification preferences',
            () => {}
          )}
          {renderMenuItem(
            'moon',
            'Dark Mode',
            theme === 'dark' ? 'Enabled' : 'Disabled',
            handleThemeToggle,
            <TouchableOpacity onPress={handleThemeToggle}>
              <View style={[
                styles.toggle,
                theme === 'dark' && styles.toggleActive
              ]}>
                <View style={[
                  styles.toggleThumb,
                  theme === 'dark' && styles.toggleThumbActive
                ]} />
              </View>
            </TouchableOpacity>
          )}
          {renderMenuItem(
            'language',
            'Language',
            'English',
            () => {}
          )}
          {renderMenuItem(
            'card',
            'Currency',
            'USD',
            () => {}
          )}
        </Card>

        <Card style={styles.menuCard} padding="none">
          {renderMenuItem(
            'time',
            'Order History',
            'View your trading history',
            () => {}
          )}
          {renderMenuItem(
            'star',
            'Watchlist',
            'Manage your favorite coins',
            () => {}
          )}
          {renderMenuItem(
            'alert-circle',
            'Price Alerts',
            'Manage your price notifications',
            () => {}
          )}
        </Card>

        <Card style={styles.menuCard} padding="none">
          {renderMenuItem(
            'help-circle',
            'Help & Support',
            'Get help with your account',
            () => {}
          )}
          {renderMenuItem(
            'information-circle',
            'About',
            'App version and information',
            () => {}
          )}
          {renderMenuItem(
            'document',
            'Terms & Privacy',
            'Legal information',
            () => {}
          )}
        </Card>

        <View style={styles.logoutContainer}>
          <Button
            title="Logout"
            variant="danger"
            size="lg"
            fullWidth
            onPress={handleLogout}
            icon={<Ionicons name="log-out" size={20} color="#FFFFFF" />}
            iconPosition="left"
          />
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>TradeX v1.0.0</Text>
          <Text style={styles.footerSubtext}>
            Demo trading environment - No real money involved
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark[950],
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: SPACING.xl,
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.xl,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  profileInitials: {
    ...TYPOGRAPHY['2xl'],
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  profileName: {
    ...TYPOGRAPHY.xl,
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  profileEmail: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[400],
    marginBottom: SPACING.sm,
  },
  kycBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    backgroundColor: COLORS.dark[800],
    borderRadius: BORDER_RADIUS.full,
  },
  kycText: {
    ...TYPOGRAPHY.sm,
    fontWeight: '500',
    marginLeft: SPACING.xs,
  },
  menuCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark[700],
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary[500] + '20',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  menuItemContent: {
    flex: 1,
  },
  menuItemTitle: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: 2,
  },
  menuItemSubtitle: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[400],
  },
  toggle: {
    width: 50,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.dark[600],
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  toggleActive: {
    backgroundColor: COLORS.primary[500],
  },
  toggleThumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    alignSelf: 'flex-start',
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  logoutContainer: {
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.lg,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  footerText: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[400],
    marginBottom: SPACING.xs,
  },
  footerSubtext: {
    ...TYPOGRAPHY.xs,
    color: COLORS.dark[500],
    textAlign: 'center',
    fontStyle: 'italic',
  },
});