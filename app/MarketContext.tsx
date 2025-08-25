import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { CoinData, GlobalMarketData } from '../types';
import { apiService } from '../services/api';
import { MARKET_CONFIG } from '../constants';

// Market State
interface MarketState {
  coins: Record<string, CoinData>;
  globalData: GlobalMarketData | null;
  trendingCoins: any[];
  isLoading: boolean;
  error: string | null;
  lastUpdated: Date | null;
  watchlist: string[];
}

// Market Actions
type MarketAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_COINS'; payload: CoinData[] }
  | { type: 'UPDATE_COIN'; payload: CoinData }
  | { type: 'SET_GLOBAL_DATA'; payload: GlobalMarketData }
  | { type: 'SET_TRENDING'; payload: any[] }
  | { type: 'SET_WATCHLIST'; payload: string[] }
  | { type: 'ADD_TO_WATCHLIST'; payload: string }
  | { type: 'REMOVE_FROM_WATCHLIST'; payload: string }
  | { type: 'SET_LAST_UPDATED'; payload: Date };

// Initial State
const initialState: MarketState = {
  coins: {},
  globalData: null,
  trendingCoins: [],
  isLoading: false,
  error: null,
  lastUpdated: null,
  watchlist: [],
};

// Market Reducer
const marketReducer = (state: MarketState, action: MarketAction): MarketState => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    case 'SET_COINS':
      const coinsMap = action.payload.reduce((acc, coin) => {
        acc[coin.id] = coin;
        return acc;
      }, {} as Record<string, CoinData>);
      return {
        ...state,
        coins: { ...state.coins, ...coinsMap },
        isLoading: false,
        error: null,
      };
    case 'UPDATE_COIN':
      return {
        ...state,
        coins: {
          ...state.coins,
          [action.payload.id]: action.payload,
        },
      };
    case 'SET_GLOBAL_DATA':
      return {
        ...state,
        globalData: action.payload,
      };
    case 'SET_TRENDING':
      return {
        ...state,
        trendingCoins: action.payload,
      };
    case 'SET_WATCHLIST':
      return {
        ...state,
        watchlist: action.payload,
      };
    case 'ADD_TO_WATCHLIST':
      return {
        ...state,
        watchlist: state.watchlist.includes(action.payload)
          ? state.watchlist
          : [...state.watchlist, action.payload],
      };
    case 'REMOVE_FROM_WATCHLIST':
      return {
        ...state,
        watchlist: state.watchlist.filter(id => id !== action.payload),
      };
    case 'SET_LAST_UPDATED':
      return {
        ...state,
        lastUpdated: action.payload,
      };
    default:
      return state;
  }
};

// Market Context
interface MarketContextType extends MarketState {
  fetchMarketData: () => Promise<void>;
  fetchCoinDetails: (coinId: string) => Promise<CoinData | null>;
  refreshData: () => Promise<void>;
  searchCoins: (query: string) => CoinData[];
  getTopGainers: () => CoinData[];
  getTopLosers: () => CoinData[];
  addToWatchlist: (coinId: string) => void;
  removeFromWatchlist: (coinId: string) => void;
  isInWatchlist: (coinId: string) => boolean;
  clearError: () => void;
}

const MarketContext = createContext<MarketContextType | undefined>(undefined);

// Market Provider
interface MarketProviderProps {
  children: ReactNode;
}

export const MarketProvider: React.FC<MarketProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(marketReducer, initialState);

  // Initialize market data
  useEffect(() => {
    initializeMarketData();
  }, []);

  // Set up periodic updates
  useEffect(() => {
    const interval = setInterval(() => {
      fetchMarketData();
    }, MARKET_CONFIG.UPDATE_INTERVAL);

    return () => clearInterval(interval);
  }, []);

  const initializeMarketData = async () => {
    await fetchMarketData();
    await fetchGlobalData();
    await fetchTrendingCoins();
  };

  const fetchMarketData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const coins = await apiService.getCoinsMarkets(
        MARKET_CONFIG.DEFAULT_CURRENCY,
        undefined,
        'market_cap_desc',
        MARKET_CONFIG.TOP_COINS_LIMIT,
        1,
        true,
        '24h,7d,30d'
      );

      dispatch({ type: 'SET_COINS', payload: coins });
      dispatch({ type: 'SET_LAST_UPDATED', payload: new Date() });
    } catch (error) {
      console.error('Error fetching market data:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch market data' });
    }
  };

  const fetchGlobalData = async () => {
    try {
      const globalData = await apiService.getGlobalData();
      dispatch({ type: 'SET_GLOBAL_DATA', payload: globalData });
    } catch (error) {
      console.error('Error fetching global data:', error);
    }
  };

  const fetchTrendingCoins = async () => {
    try {
      const trending = await apiService.getTrendingCoins();
      dispatch({ type: 'SET_TRENDING', payload: trending.coins || [] });
    } catch (error) {
      console.error('Error fetching trending coins:', error);
    }
  };

  const fetchCoinDetails = async (coinId: string): Promise<CoinData | null> => {
    try {
      const coinDetails = await apiService.getCoinDetails(coinId);
      
      // Convert detailed coin data to CoinData format
      const coinData: CoinData = {
        id: coinDetails.id,
        symbol: coinDetails.symbol,
        name: coinDetails.name,
        image: coinDetails.image?.large || coinDetails.image?.small,
        current_price: coinDetails.market_data?.current_price?.usd || 0,
        market_cap: coinDetails.market_data?.market_cap?.usd || 0,
        market_cap_rank: coinDetails.market_cap_rank || 0,
        total_volume: coinDetails.market_data?.total_volume?.usd || 0,
        high_24h: coinDetails.market_data?.high_24h?.usd || 0,
        low_24h: coinDetails.market_data?.low_24h?.usd || 0,
        price_change_24h: coinDetails.market_data?.price_change_24h || 0,
        price_change_percentage_24h: coinDetails.market_data?.price_change_percentage_24h || 0,
        market_cap_change_24h: coinDetails.market_data?.market_cap_change_24h || 0,
        market_cap_change_percentage_24h: coinDetails.market_data?.market_cap_change_percentage_24h || 0,
        circulating_supply: coinDetails.market_data?.circulating_supply || 0,
        total_supply: coinDetails.market_data?.total_supply,
        max_supply: coinDetails.market_data?.max_supply,
        ath: coinDetails.market_data?.ath?.usd || 0,
        ath_change_percentage: coinDetails.market_data?.ath_change_percentage?.usd || 0,
        ath_date: coinDetails.market_data?.ath_date?.usd || '',
        atl: coinDetails.market_data?.atl?.usd || 0,
        atl_change_percentage: coinDetails.market_data?.atl_change_percentage?.usd || 0,
        atl_date: coinDetails.market_data?.atl_date?.usd || '',
        last_updated: coinDetails.last_updated || new Date().toISOString(),
        sparkline_in_7d: coinDetails.market_data?.sparkline_7d,
      };

      dispatch({ type: 'UPDATE_COIN', payload: coinData });
      return coinData;
    } catch (error) {
      console.error('Error fetching coin details:', error);
      return null;
    }
  };

  const refreshData = async () => {
    await fetchMarketData();
    await fetchGlobalData();
    await fetchTrendingCoins();
  };

  const searchCoins = (query: string): CoinData[] => {
    if (!query.trim()) return [];
    
    const lowerQuery = query.toLowerCase();
    return Object.values(state.coins).filter(coin =>
      coin.name.toLowerCase().includes(lowerQuery) ||
      coin.symbol.toLowerCase().includes(lowerQuery)
    );
  };

  const getTopGainers = (): CoinData[] => {
    return Object.values(state.coins)
      .filter(coin => coin.price_change_percentage_24h > 0)
      .sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h)
      .slice(0, 10);
  };

  const getTopLosers = (): CoinData[] => {
    return Object.values(state.coins)
      .filter(coin => coin.price_change_percentage_24h < 0)
      .sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h)
      .slice(0, 10);
  };

  const addToWatchlist = (coinId: string) => {
    dispatch({ type: 'ADD_TO_WATCHLIST', payload: coinId });
  };

  const removeFromWatchlist = (coinId: string) => {
    dispatch({ type: 'REMOVE_FROM_WATCHLIST', payload: coinId });
  };

  const isInWatchlist = (coinId: string): boolean => {
    return state.watchlist.includes(coinId);
  };

  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const value: MarketContextType = {
    ...state,
    fetchMarketData,
    fetchCoinDetails,
    refreshData,
    searchCoins,
    getTopGainers,
    getTopLosers,
    addToWatchlist,
    removeFromWatchlist,
    isInWatchlist,
    clearError,
  };

  return <MarketContext.Provider value={value}>{children}</MarketContext.Provider>;
};

// Custom hook to use market context
export const useMarket = (): MarketContextType => {
  const context = useContext(MarketContext);
  if (context === undefined) {
    throw new Error('useMarket must be used within a MarketProvider');
  }
  return context;
};

export default MarketContext;