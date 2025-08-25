import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../src/context/AppContext';
import { useAuth } from '../../src/context/AuthContext';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { formatPrice, formatCrypto, formatDateTime, formatPercentage } from '../../src/utils/format';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../../src/constants';
import { Transaction } from '../../src/types';

export default function WalletScreen() {
  const { portfolio, transactions, balances } = useApp();
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState<'assets' | 'transactions'>('assets');

  const recentTransactions = transactions.slice(0, 10);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <Text style={styles.title}>Wallet</Text>
        <Text style={styles.subtitle}>Manage your portfolio</Text>
      </View>
      <TouchableOpacity style={styles.settingsButton}>
        <Ionicons name="settings" size={24} color={COLORS.dark[200]} />
      </TouchableOpacity>
    </View>
  );

  const renderPortfolioOverview = () => (
    <Card style={styles.portfolioCard} variant="glass" padding="lg">
      <View style={styles.portfolioHeader}>
        <Text style={styles.portfolioTitle}>Total Balance</Text>
        <View style={styles.portfolioActions}>
          <TouchableOpacity style={styles.actionIcon}>
            <Ionicons name="eye" size={20} color={COLORS.dark[400]} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionIcon}>
            <Ionicons name="refresh" size={20} color={COLORS.dark[400]} />
          </TouchableOpacity>
        </View>
      </View>

      <Text style={styles.portfolioBalance}>
        {formatPrice(portfolio?.totalValue || 0)}
      </Text>

      <View style={styles.portfolioStats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>24h Change</Text>
          <Text style={[
            styles.statValue,
            {
              color: (portfolio?.dayChangePercentage || 0) >= 0 ? COLORS.success : COLORS.danger
            }
          ]}>
            {formatPrice(portfolio?.dayChange || 0)}
          </Text>
          <Text style={[
            styles.statPercentage,
            {
              color: (portfolio?.dayChangePercentage || 0) >= 0 ? COLORS.success : COLORS.danger
            }
          ]}>
            {formatPercentage(portfolio?.dayChangePercentage || 0, 2, 2, true)}
          </Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Total P&L</Text>
          <Text style={[
            styles.statValue,
            {
              color: (portfolio?.totalPnL || 0) >= 0 ? COLORS.success : COLORS.danger
            }
          ]}>
            {formatPrice(portfolio?.totalPnL || 0)}
          </Text>
          <Text style={[
            styles.statPercentage,
            {
              color: (portfolio?.totalPnLPercentage || 0) >= 0 ? COLORS.success : COLORS.danger
            }
          ]}>
            {formatPercentage(portfolio?.totalPnLPercentage || 0, 2, 2, true)}
          </Text>
        </View>
      </View>

      <View style={styles.quickActions}>
        <Button
          title="Deposit"
          variant="primary"
          size="sm"
          onPress={() => {}}
          icon={<Ionicons name="arrow-down" size={16} color="#FFFFFF" />}
          style={styles.actionButton}
        />
        <Button
          title="Withdraw"
          variant="secondary"
          size="sm"
          onPress={() => {}}
          icon={<Ionicons name="arrow-up" size={16} color={COLORS.primary[500]} />}
          style={styles.actionButton}
        />
        <Button
          title="Trade"
          variant="success"
          size="sm"
          onPress={() => router.push('/(tabs)/trading')}
          icon={<Ionicons name="swap-horizontal" size={16} color="#FFFFFF" />}
          style={styles.actionButton}
        />
      </View>
    </Card>
  );

  const renderTabSelector = () => (
    <View style={styles.tabSelector}>
      <TouchableOpacity
        style={[
          styles.tab,
          selectedTab === 'assets' && styles.tabActive,
        ]}
        onPress={() => setSelectedTab('assets')}
      >
        <Text style={[
          styles.tabText,
          selectedTab === 'assets' && styles.tabTextActive,
        ]}>
          Assets
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          styles.tab,
          selectedTab === 'transactions' && styles.tabActive,
        ]}
        onPress={() => setSelectedTab('transactions')}
      >
        <Text style={[
          styles.tabText,
          selectedTab === 'transactions' && styles.tabTextActive,
        ]}>
          Transactions
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderAssetItem = (asset: any) => (
    <TouchableOpacity
      key={asset.coinId}
      style={styles.assetItem}
      onPress={() => router.push(`/modal/${asset.coinId}`)}
    >
      <View style={styles.assetLeft}>
        <View style={styles.assetIcon}>
          <Text style={styles.assetIconText}>
            {asset.symbol.charAt(0).toUpperCase()}
          </Text>
        </View>
        <View style={styles.assetInfo}>
          <Text style={styles.assetName}>{asset.name}</Text>
          <Text style={styles.assetSymbol}>{asset.symbol.toUpperCase()}</Text>
        </View>
      </View>

      <View style={styles.assetRight}>
        <Text style={styles.assetAmount}>
          {formatCrypto(asset.amount, asset.symbol)}
        </Text>
        <Text style={styles.assetValue}>
          {formatPrice(asset.value)}
        </Text>
        <Text style={[
          styles.assetPnl,
          { color: asset.pnlPercentage >= 0 ? COLORS.success : COLORS.danger }
        ]}>
          {formatPercentage(asset.pnlPercentage, 2, 2, true)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderTransactionItem = ({ item }: { item: Transaction }) => (
    <TouchableOpacity style={styles.transactionItem}>
      <View style={styles.transactionLeft}>
        <View style={[
          styles.transactionIcon,
          {
            backgroundColor: item.type === 'buy' ? COLORS.success + '20' :
                            item.type === 'sell' ? COLORS.danger + '20' :
                            COLORS.primary[500] + '20'
          }
        ]}>
          <Ionicons
            name={
              item.type === 'buy' ? 'arrow-down' :
              item.type === 'sell' ? 'arrow-up' :
              'swap-horizontal'
            }
            size={20}
            color={
              item.type === 'buy' ? COLORS.success :
              item.type === 'sell' ? COLORS.danger :
              COLORS.primary[500]
            }
          />
        </View>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionType}>
            {item.type.charAt(0).toUpperCase() + item.type.slice(1)} {item.symbol?.toUpperCase()}
          </Text>
          <Text style={styles.transactionDate}>
            {formatDateTime(item.createdAt)}
          </Text>
        </View>
      </View>

      <View style={styles.transactionRight}>
        <Text style={styles.transactionAmount}>
          {item.symbol ? formatCrypto(item.amount, item.symbol) : formatPrice(item.amount)}
        </Text>
        <Text style={[
          styles.transactionStatus,
          {
            color: item.status === 'completed' ? COLORS.success :
                   item.status === 'pending' ? COLORS.warning :
                   item.status === 'failed' ? COLORS.danger :
                   COLORS.dark[400]
          }
        ]}>
          {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderEmptyState = (type: 'assets' | 'transactions') => (
    <View style={styles.emptyState}>
      <Ionicons
        name={type === 'assets' ? 'wallet' : 'receipt'}
        size={64}
        color={COLORS.dark[600]}
      />
      <Text style={styles.emptyStateTitle}>
        {type === 'assets' ? 'No Assets' : 'No Transactions'}
      </Text>
      <Text style={styles.emptyStateText}>
        {type === 'assets'
          ? 'Start trading to build your portfolio'
          : 'Your transaction history will appear here'
        }
      </Text>
      {type === 'assets' && (
        <Button
          title="Start Trading"
          variant="primary"
          size="md"
          onPress={() => router.push('/(tabs)/trading')}
          style={styles.emptyStateButton}
        />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {renderHeader()}
        {renderPortfolioOverview()}
        {renderTabSelector()}

        <Card style={styles.contentCard} padding="none">
          {selectedTab === 'assets' ? (
            portfolio?.assets && portfolio.assets.length > 0 ? (
              portfolio.assets.map(renderAssetItem)
            ) : (
              renderEmptyState('assets')
            )
          ) : (
            recentTransactions.length > 0 ? (
              <FlatList
                data={recentTransactions}
                renderItem={renderTransactionItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            ) : (
              renderEmptyState('transactions')
            )
          )}
        </Card>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    ...TYPOGRAPHY['2xl'],
    color: COLORS.dark[50],
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[400],
  },
  settingsButton: {
    padding: SPACING.sm,
  },
  portfolioCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  portfolioHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  portfolioTitle: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[300],
    fontWeight: '500',
  },
  portfolioActions: {
    flexDirection: 'row',
  },
  actionIcon: {
    marginLeft: SPACING.sm,
  },
  portfolioBalance: {
    ...TYPOGRAPHY['4xl'],
    color: COLORS.dark[50],
    fontWeight: 'bold',
    marginBottom: SPACING.lg,
  },
  portfolioStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[400],
    marginBottom: SPACING.xs,
  },
  statValue: {
    ...TYPOGRAPHY.base,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  statPercentage: {
    ...TYPOGRAPHY.sm,
    fontWeight: '500',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  tabSelector: {
    flexDirection: 'row',
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.dark[800],
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xs,
  },
  tab: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.primary[500],
  },
  tabText: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[300],
    fontWeight: '500',
  },
  tabTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  contentCard: {
    marginHorizontal: SPACING.lg,
  },
  assetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark[700],
  },
  assetLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  assetIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  assetIconText: {
    ...TYPOGRAPHY.base,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  assetInfo: {
    flex: 1,
  },
  assetName: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: 2,
  },
  assetSymbol: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[400],
  },
  assetRight: {
    alignItems: 'flex-end',
  },
  assetAmount: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: 2,
  },
  assetValue: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[300],
    marginBottom: 2,
  },
  assetPnl: {
    ...TYPOGRAPHY.sm,
    fontWeight: '500',
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark[700],
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionType: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionDate: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[400],
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: 2,
  },
  transactionStatus: {
    ...TYPOGRAPHY.sm,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING['6xl'],
  },
  emptyStateTitle: {
    ...TYPOGRAPHY.lg,
    color: COLORS.dark[200],
    fontWeight: '600',
    marginTop: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  emptyStateText: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[400],
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  emptyStateButton: {
    marginTop: SPACING.lg,
  },
});