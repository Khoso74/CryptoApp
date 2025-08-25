import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Portfolio, Balance, Transaction, Order, PriceAlert, AppNotification } from '../types';
import { storageService } from '../services/storage';
import { useAuth } from './AuthContext';

// App State
interface AppState {
  // Portfolio & Trading
  portfolio: Portfolio | null;
  balances: Record<string, Balance>;
  transactions: Transaction[];
  orders: Order[];
  priceAlerts: PriceAlert[];
  
  // App Settings
  theme: 'light' | 'dark';
  currency: string;
  language: string;
  
  // Notifications
  notifications: AppNotification[];
  unreadNotifications: number;
  
  // App Status
  isOnline: boolean;
  isLoading: boolean;
  error: string | null;
}

// App Actions
type AppAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_THEME'; payload: 'light' | 'dark' }
  | { type: 'SET_CURRENCY'; payload: string }
  | { type: 'SET_LANGUAGE'; payload: string }
  | { type: 'SET_ONLINE_STATUS'; payload: boolean }
  | { type: 'SET_PORTFOLIO'; payload: Portfolio }
  | { type: 'UPDATE_BALANCE'; payload: Balance }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'SET_TRANSACTIONS'; payload: Transaction[] }
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'UPDATE_ORDER'; payload: Order }
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'ADD_PRICE_ALERT'; payload: PriceAlert }
  | { type: 'REMOVE_PRICE_ALERT'; payload: string }
  | { type: 'SET_PRICE_ALERTS'; payload: PriceAlert[] }
  | { type: 'ADD_NOTIFICATION'; payload: AppNotification }
  | { type: 'MARK_NOTIFICATION_READ'; payload: string }
  | { type: 'CLEAR_NOTIFICATIONS' };

// Initial State
const initialState: AppState = {
  portfolio: null,
  balances: {},
  transactions: [],
  orders: [],
  priceAlerts: [],
  theme: 'dark',
  currency: 'usd',
  language: 'en',
  notifications: [],
  unreadNotifications: 0,
  isOnline: true,
  isLoading: false,
  error: null,
};

// App Reducer
const appReducer = (state: AppState, action: AppAction): AppState => {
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
    case 'SET_THEME':
      return {
        ...state,
        theme: action.payload,
      };
    case 'SET_CURRENCY':
      return {
        ...state,
        currency: action.payload,
      };
    case 'SET_LANGUAGE':
      return {
        ...state,
        language: action.payload,
      };
    case 'SET_ONLINE_STATUS':
      return {
        ...state,
        isOnline: action.payload,
      };
    case 'SET_PORTFOLIO':
      return {
        ...state,
        portfolio: action.payload,
      };
    case 'UPDATE_BALANCE':
      return {
        ...state,
        balances: {
          ...state.balances,
          [action.payload.coinId]: action.payload,
        },
      };
    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      };
    case 'SET_TRANSACTIONS':
      return {
        ...state,
        transactions: action.payload,
      };
    case 'ADD_ORDER':
      return {
        ...state,
        orders: [action.payload, ...state.orders],
      };
    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map(order =>
          order.id === action.payload.id ? action.payload : order
        ),
      };
    case 'SET_ORDERS':
      return {
        ...state,
        orders: action.payload,
      };
    case 'ADD_PRICE_ALERT':
      return {
        ...state,
        priceAlerts: [...state.priceAlerts, action.payload],
      };
    case 'REMOVE_PRICE_ALERT':
      return {
        ...state,
        priceAlerts: state.priceAlerts.filter(alert => alert.id !== action.payload),
      };
    case 'SET_PRICE_ALERTS':
      return {
        ...state,
        priceAlerts: action.payload,
      };
    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications],
        unreadNotifications: state.unreadNotifications + 1,
      };
    case 'MARK_NOTIFICATION_READ':
      return {
        ...state,
        notifications: state.notifications.map(notification =>
          notification.id === action.payload
            ? { ...notification, isRead: true }
            : notification
        ),
        unreadNotifications: Math.max(0, state.unreadNotifications - 1),
      };
    case 'CLEAR_NOTIFICATIONS':
      return {
        ...state,
        notifications: [],
        unreadNotifications: 0,
      };
    default:
      return state;
  }
};

// App Context
interface AppContextType extends AppState {
  // Settings
  updateTheme: (theme: 'light' | 'dark') => Promise<void>;
  updateCurrency: (currency: string) => Promise<void>;
  updateLanguage: (language: string) => Promise<void>;
  
  // Portfolio
  initializePortfolio: () => Promise<void>;
  updatePortfolio: (portfolio: Portfolio) => Promise<void>;
  
  // Transactions
  addTransaction: (transaction: Transaction) => Promise<void>;
  loadTransactions: () => Promise<void>;
  
  // Orders
  createOrder: (order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  cancelOrder: (orderId: string) => Promise<void>;
  
  // Price Alerts
  createPriceAlert: (alert: Omit<PriceAlert, 'id' | 'createdAt'>) => Promise<void>;
  removePriceAlert: (alertId: string) => Promise<void>;
  
  // Notifications
  addNotification: (notification: Omit<AppNotification, 'id' | 'createdAt'>) => void;
  markNotificationRead: (notificationId: string) => void;
  clearAllNotifications: () => void;
  
  // Utilities
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// App Provider
interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  // Initialize app data when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      initializeAppData();
    }
  }, [isAuthenticated, user]);

  const initializeAppData = async () => {
    try {
      // Load stored settings
      const settings = await storageService.getSettings();
      if (settings) {
        if (settings.theme) dispatch({ type: 'SET_THEME', payload: settings.theme });
        if (settings.currency) dispatch({ type: 'SET_CURRENCY', payload: settings.currency });
        if (settings.language) dispatch({ type: 'SET_LANGUAGE', payload: settings.language });
      }

      // Load user data
      await initializePortfolio();
      await loadTransactions();
      await loadPriceAlerts();
    } catch (error) {
      console.error('Error initializing app data:', error);
    }
  };

  const updateTheme = async (theme: 'light' | 'dark') => {
    try {
      dispatch({ type: 'SET_THEME', payload: theme });
      await storageService.storeTheme(theme);
      
      const settings = await storageService.getSettings() || {};
      await storageService.storeSettings({ ...settings, theme });
    } catch (error) {
      console.error('Error updating theme:', error);
    }
  };

  const updateCurrency = async (currency: string) => {
    try {
      dispatch({ type: 'SET_CURRENCY', payload: currency });
      
      const settings = await storageService.getSettings() || {};
      await storageService.storeSettings({ ...settings, currency });
    } catch (error) {
      console.error('Error updating currency:', error);
    }
  };

  const updateLanguage = async (language: string) => {
    try {
      dispatch({ type: 'SET_LANGUAGE', payload: language });
      
      const settings = await storageService.getSettings() || {};
      await storageService.storeSettings({ ...settings, language });
    } catch (error) {
      console.error('Error updating language:', error);
    }
  };

  const initializePortfolio = async () => {
    try {
      const storedPortfolio = await storageService.getPortfolio();
      if (storedPortfolio) {
        dispatch({ type: 'SET_PORTFOLIO', payload: storedPortfolio });
      } else {
        // Create initial demo portfolio
        const demoPortfolio: Portfolio = {
          totalValue: 10000,
          totalPnL: 250,
          totalPnLPercentage: 2.5,
          dayChange: 150,
          dayChangePercentage: 1.5,
          assets: [
            {
              coinId: 'bitcoin',
              symbol: 'BTC',
              name: 'Bitcoin',
              amount: 0.25,
              averagePrice: 35000,
              currentPrice: 45000,
              value: 11250,
              pnl: 2500,
              pnlPercentage: 28.57,
              allocation: 45,
              lastUpdated: new Date(),
            },
            {
              coinId: 'ethereum',
              symbol: 'ETH',
              name: 'Ethereum',
              amount: 2.5,
              averagePrice: 2200,
              currentPrice: 2800,
              value: 7000,
              pnl: 1500,
              pnlPercentage: 27.27,
              allocation: 35,
              lastUpdated: new Date(),
            },
          ],
          allocation: [],
          performance: [],
        };
        
        dispatch({ type: 'SET_PORTFOLIO', payload: demoPortfolio });
        await storageService.storePortfolio(demoPortfolio);
      }
    } catch (error) {
      console.error('Error initializing portfolio:', error);
    }
  };

  const updatePortfolio = async (portfolio: Portfolio) => {
    try {
      dispatch({ type: 'SET_PORTFOLIO', payload: portfolio });
      await storageService.storePortfolio(portfolio);
    } catch (error) {
      console.error('Error updating portfolio:', error);
    }
  };

  const addTransaction = async (transaction: Transaction) => {
    try {
      dispatch({ type: 'ADD_TRANSACTION', payload: transaction });
      await storageService.addTransaction(transaction);
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  };

  const loadTransactions = async () => {
    try {
      const transactions = await storageService.getTransactions();
      dispatch({ type: 'SET_TRANSACTIONS', payload: transactions });
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const createOrder = async (orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const order: Order = {
        ...orderData,
        id: Date.now().toString(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      dispatch({ type: 'ADD_ORDER', payload: order });
      
      // Simulate order processing
      setTimeout(() => {
        const filledOrder: Order = {
          ...order,
          status: 'filled',
          filled: order.amount,
          remaining: 0,
          executedAt: new Date(),
          updatedAt: new Date(),
        };
        dispatch({ type: 'UPDATE_ORDER', payload: filledOrder });
        
        // Add corresponding transaction
        const transaction: Transaction = {
          id: Date.now().toString(),
          userId: user?.id || '',
          type: order.side,
          coinId: order.coinId,
          symbol: order.symbol,
          amount: order.amount,
          price: order.price,
          fee: order.amount * (order.price || 0) * 0.001, // 0.1% fee
          total: order.amount * (order.price || 0),
          status: 'completed',
          createdAt: new Date(),
          updatedAt: new Date(),
          confirmedAt: new Date(),
        };
        
        addTransaction(transaction);
      }, 2000);
    } catch (error) {
      console.error('Error creating order:', error);
    }
  };

  const cancelOrder = async (orderId: string) => {
    try {
      const order = state.orders.find(o => o.id === orderId);
      if (order && order.status === 'pending') {
        const cancelledOrder: Order = {
          ...order,
          status: 'cancelled',
          updatedAt: new Date(),
        };
        dispatch({ type: 'UPDATE_ORDER', payload: cancelledOrder });
      }
    } catch (error) {
      console.error('Error cancelling order:', error);
    }
  };

  const createPriceAlert = async (alertData: Omit<PriceAlert, 'id' | 'createdAt'>) => {
    try {
      const alert: PriceAlert = {
        ...alertData,
        id: Date.now().toString(),
        createdAt: new Date(),
      };
      
      dispatch({ type: 'ADD_PRICE_ALERT', payload: alert });
      await storageService.addPriceAlert(alert);
    } catch (error) {
      console.error('Error creating price alert:', error);
    }
  };

  const removePriceAlert = async (alertId: string) => {
    try {
      dispatch({ type: 'REMOVE_PRICE_ALERT', payload: alertId });
      await storageService.removePriceAlert(alertId);
    } catch (error) {
      console.error('Error removing price alert:', error);
    }
  };

  const loadPriceAlerts = async () => {
    try {
      const alerts = await storageService.getPriceAlerts();
      dispatch({ type: 'SET_PRICE_ALERTS', payload: alerts });
    } catch (error) {
      console.error('Error loading price alerts:', error);
    }
  };

  const addNotification = (notificationData: Omit<AppNotification, 'id' | 'createdAt'>) => {
    const notification: AppNotification = {
      ...notificationData,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    
    dispatch({ type: 'ADD_NOTIFICATION', payload: notification });
  };

  const markNotificationRead = (notificationId: string) => {
    dispatch({ type: 'MARK_NOTIFICATION_READ', payload: notificationId });
  };

  const clearAllNotifications = () => {
    dispatch({ type: 'CLEAR_NOTIFICATIONS' });
  };

  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const value: AppContextType = {
    ...state,
    updateTheme,
    updateCurrency,
    updateLanguage,
    initializePortfolio,
    updatePortfolio,
    addTransaction,
    loadTransactions,
    createOrder,
    cancelOrder,
    createPriceAlert,
    removePriceAlert,
    addNotification,
    markNotificationRead,
    clearAllNotifications,
    clearError,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// Custom hook to use app context
export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;