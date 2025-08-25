import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { CoinData } from '../../types';
import { formatPrice, formatPercentage, formatPriceChange } from '../../utils/format';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../../constants';

interface CoinRowProps {
  coin: CoinData;
  onPress: () => void;
  showWatchlist?: boolean;
  isInWatchlist?: boolean;
  onWatchlistToggle?: () => void;
}

export const CoinRow: React.FC<CoinRowProps> = ({
  coin,
  onPress,
  showWatchlist = false,
  isInWatchlist = false,
  onWatchlistToggle,
}) => {
  const priceChangeData = formatPriceChange(coin.price_change_percentage_24h, true);

  const renderSparkline = () => {
    if (!coin.sparkline_in_7d?.price) return null;

    // Simple sparkline representation with text
    const prices = coin.sparkline_in_7d.price;
    const isPositive = prices[prices.length - 1] > prices[0];
    
    return (
      <View style={styles.sparklineContainer}>
        <Text style={[
          styles.sparklineText,
          { color: isPositive ? COLORS.success : COLORS.danger }
        ]}>
          {isPositive ? '📈' : '📉'}
        </Text>
      </View>
    );
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.leftSection}>
        <View style={styles.iconContainer}>
          {coin.image ? (
            <Image
              source={{ uri: coin.image }}
              style={styles.coinIcon}
              defaultSource={require('../../../assets/images/favicon.png')}
            />
          ) : (
            <View style={styles.placeholderIcon}>
              <Text style={styles.placeholderText}>
                {coin.symbol.charAt(0).toUpperCase()}
              </Text>
            </View>
          )}
          {coin.market_cap_rank && (
            <View style={styles.rankBadge}>
              <Text style={styles.rankText}>{coin.market_cap_rank}</Text>
            </View>
          )}
        </View>
        
        <View style={styles.coinInfo}>
          <Text style={styles.coinName} numberOfLines={1}>
            {coin.name}
          </Text>
          <Text style={styles.coinSymbol}>
            {coin.symbol.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.centerSection}>
        {renderSparkline()}
      </View>

      <View style={styles.rightSection}>
        <Text style={styles.price}>
          {formatPrice(coin.current_price)}
        </Text>
        <View style={styles.changeContainer}>
          <Text style={[
            styles.changeText,
            { color: priceChangeData.color }
          ]}>
            {priceChangeData.formatted}
          </Text>
        </View>
      </View>

      {showWatchlist && (
        <TouchableOpacity
          style={styles.watchlistButton}
          onPress={onWatchlistToggle}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons
            name={isInWatchlist ? 'star' : 'star-outline'}
            size={20}
            color={isInWatchlist ? COLORS.warning : COLORS.dark[400]}
          />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.dark[800],
    borderBottomWidth: 1,
    borderBottomColor: COLORS.dark[700],
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    position: 'relative',
    marginRight: SPACING.md,
  },
  coinIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  placeholderIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.primary[500],
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    ...TYPOGRAPHY.base,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  rankBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.dark[600],
    borderRadius: BORDER_RADIUS.sm,
    paddingHorizontal: 4,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: 'center',
  },
  rankText: {
    ...TYPOGRAPHY.xs,
    color: COLORS.dark[200],
    fontWeight: '500',
  },
  coinInfo: {
    flex: 1,
  },
  coinName: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: 2,
  },
  coinSymbol: {
    ...TYPOGRAPHY.sm,
    color: COLORS.dark[400],
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
  },
  sparklineContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  sparklineText: {
    fontSize: 16,
  },
  rightSection: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  price: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[50],
    fontWeight: '600',
    marginBottom: 2,
  },
  changeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  changeText: {
    ...TYPOGRAPHY.sm,
    fontWeight: '500',
  },
  watchlistButton: {
    marginLeft: SPACING.sm,
    padding: SPACING.xs,
  },
});

export default CoinRow;