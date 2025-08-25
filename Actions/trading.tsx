import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useMarket } from '../../src/context/MarketContext';
import { useApp } from '../../src/context/AppContext';
import { useAuth } from '../../src/context/AuthContext';
import { Card } from '../../src/components/ui/Card';
import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { LoadingSpinner } from '../../src/components/ui/LoadingSpinner';
import { formatPrice, formatCrypto, parseNumberInput } from '../../src/utils/format';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../../src/constants';
import { OrderType, OrderSide } from '../../src/types';

export default function TradingScreen() {
  const { coins, isLoading } = useMarket();
  const { createOrder } = useApp();
  const { user } = useAuth();
  
  const [selectedCoin, setSelectedCoin] = useState('bitcoin');
  const [orderSide, setOrderSide] = useState<OrderSide>('buy');
  const [orderType, setOrderType] = useState<OrderType>('market');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const coin = coins[selectedCoin];
  const currentPrice = coin?.current_price || 0;
  const totalValue = parseNumberInput(amount) * (orderType === 'market' ? currentPrice : parseNumberInput(price));

  const topCoins = Object.values(coins).slice(0, 10);

  const handleSubmitOrder = async () => {
    if (!coin || !user) return;

    const orderAmount = parseNumberInput(amount);
    const orderPrice = orderType === 'market' ? currentPrice : parseNumberInput(price);

    if (orderAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (orderType === 'limit' && orderPrice <= 0) {
      Alert.alert('Error', 'Please enter a valid price');
      return;
    }

    setIsSubmitting(true);

    try {
      await createOrder({
        userId: user.id,
        coinId: coin.id,
        symbol: coin.symbol,
        type: orderType,
        side: orderSide,
        amount: orderAmount,
        price: orderPrice,
        filled: 0,
        remaining: orderAmount,
        status: 'pending',
      });

      Alert.alert(
        'Order Submitted',
        `${orderSide.toUpperCase()} order for ${formatCrypto(orderAmount, coin.symbol)} has been submitted.`,
        [{ text: 'OK', onPress: () => {
          setAmount('');
          setPrice('');
        }}]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to submit order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderCoinSelector = () => (
    <Card style={styles.coinSelectorCard} padding="lg">
      <Text style={styles.sectionTitle}>Select Cryptocurrency</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {topCoins.map((coinOption) => (
          <TouchableOpacity
            key={coinOption.id}
            style={[
              styles.coinOption,
              selectedCoin === coinOption.id && styles.coinOptionSelected,
            ]}
            onPress={() => setSelectedCoin(coinOption.id)}
          >
            <Text style={[
              styles.coinSymbol,
              selectedCoin === coinOption.id && styles.coinSymbolSelected,
            ]}>
              {coinOption.symbol.toUpperCase()}
            </Text>
            <Text style={[
              styles.coinPrice,
              selectedCoin === coinOption.id && styles.coinPriceSelected,
            ]}>
              {formatPrice(coinOption.current_price)}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Card>
  );

  const renderOrderTypeSelector = () => (
    <Card style={styles.orderTypeCard} padding="lg">
      <Text style={styles.sectionTitle}>Order Type</Text>
      <View style={styles.orderTypeButtons}>
        {(['market', 'limit'] as OrderType[]).map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.orderTypeButton,
              orderType === type && styles.orderTypeButtonSelected,
            ]}
            onPress={() => setOrderType(type)}
          >
            <Text style={[
              styles.orderTypeButtonText,
              orderType === type && styles.orderTypeButtonTextSelected,
            ]}>
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </Card>
  );

  const renderTradingForm = () => (
    <Card style={styles.tradingCard} padding="lg">
      <View style={styles.sideSelector}>
        <TouchableOpacity
          style={[
            styles.sideButton,
            styles.buyButton,
            orderSide === 'buy' && styles.sideButtonSelected,
          ]}
          onPress={() => setOrderSide('buy')}
        >
          <Text style={[
            styles.sideButtonText,
            orderSide === 'buy' && styles.sideButtonTextSelected,
          ]}>
            Buy
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.sideButton,
            styles.sellButton,
            orderSide === 'sell' && styles.sideButtonSelected,
          ]}
          onPress={() => setOrderSide('sell')}
        >
          <Text style={[
            styles.sideButtonText,
            orderSide === 'sell' && styles.sideButtonTextSelected,
          ]}>
            Sell
          </Text>
        </TouchableOpacity>
      </View>

      {coin && (
        <View style={styles.priceInfo}>
          <Text style={styles.priceLabel}>Current Price</Text>
          <Text style={styles.currentPrice}>{formatPrice(currentPrice)}</Text>
        </View>
      )}

      <Input
        label={`Amount (${coin?.symbol.toUpperCase() || ''})`}
        placeholder="0.00"
        value={amount}
        onChangeText={setAmount}
        keyboardType="decimal-pad"
        leftIcon="pie-chart"
      />

      {orderType === 'limit' && (
        <Input
          label="Price (USD)"
          placeholder={formatPrice(currentPrice)}
          value={price}
          onChangeText={setPrice}
          keyboardType="decimal-pad"
          leftIcon="pricetag"
        />
      )}

      <View style={styles.orderSummary}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total</Text>
          <Text style={styles.summaryValue}>
            {formatPrice(totalValue || 0)}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Fee (0.1%)</Text>
          <Text style={styles.summaryValue}>
            {formatPrice((totalValue || 0) * 0.001)}
          </Text>
        </View>
      </View>

      <Button
        title={`${orderSide.toUpperCase()} ${coin?.symbol.toUpperCase() || ''}`}
        variant={orderSide === 'buy' ? 'success' : 'danger'}
        size="lg"
        fullWidth
        loading={isSubmitting}
        onPress={handleSubmitOrder}
        disabled={!coin || !parseNumberInput(amount)}
        style={styles.submitButton}
      />

      <Text style={styles.disclaimer}>
        This is a demo trading environment. No real transactions are executed.
      </Text>
    </Card>
  );

  if (isLoading && Object.keys(coins).length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <LoadingSpinner text="Loading trading data..." />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Trading</Text>
          <Text style={styles.subtitle}>Buy and sell cryptocurrencies</Text>
        </View>

        {renderCoinSelector()}
        {renderOrderTypeSelector()}
        {renderTradingForm()}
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
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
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
  sectionTitle: {
    ...TYPOGRAPHY.lg,
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: SPACING.lg,
  },
  coinSelectorCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  coinOption: {
    backgroundColor: COLORS.dark[700],
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginRight: SPACING.md,
    minWidth: 80,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  coinOptionSelected: {
    borderColor: COLORS.primary[500],
    backgroundColor: COLORS.primary[500] + '20',
  },
  coinSymbol: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[200],
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  coinSymbolSelected: {
    color: COLORS.primary[400],
  },
  coinPrice: {
    ...TYPOGRAPHY.xs,
    color: COLORS.dark[400],
  },
  coinPriceSelected: {
    color: COLORS.primary[300],
  },
  orderTypeCard: {
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  orderTypeButtons: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  orderTypeButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.dark[700],
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
  },
  orderTypeButtonSelected: {
    borderColor: COLORS.primary[500],
    backgroundColor: COLORS.primary[500] + '20',
  },
  orderTypeButtonText: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[200],
    fontWeight: '500',
  },
  orderTypeButtonTextSelected: {
    color: COLORS.primary[400],
    fontWeight: '600',
  },
  tradingCard: {
    marginHorizontal: SPACING.lg,
  },
  sideSelector: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
    gap: SPACING.md,
  },
  sideButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    borderWidth: 2,
  },
  buyButton: {
    backgroundColor: COLORS.success + '20',
    borderColor: 'transparent',
  },
  sellButton: {
    backgroundColor: COLORS.danger + '20',
    borderColor: 'transparent',
  },
  sideButtonSelected: {
    borderColor: COLORS.primary[500],
  },
  sideButtonText: {
    ...TYPOGRAPHY.base,
    fontWeight: '600',
  },
  sideButtonTextSelected: {
    color: COLORS.primary[400],
  },
  priceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    padding: SPACING.md,
    backgroundColor: COLORS.dark[800],
    borderRadius: BORDER_RADIUS.md,
  },
  priceLabel: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[300],
  },
  currentPrice: {
    ...TYPOGRAPHY.lg,
    color: COLORS.dark[50],
    fontWeight: '600',
  },
  orderSummary: {
    backgroundColor: COLORS.dark[800],
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  summaryLabel: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[300],
  },
  summaryValue: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[50],
    fontWeight: '600',
  },
  submitButton: {
    marginBottom: SPACING.lg,
  },
  disclaimer: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[500],
    textAlign: 'center',
    fontStyle: 'italic',
  },
});