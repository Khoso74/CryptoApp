import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { User, LoginForm, SignupForm } from '../types';
import { storageService } from '../services/storage';
import { apiService } from '../services/api';

// Auth State
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Auth Actions
type AuthAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'LOGIN_SUCCESS'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'UPDATE_USER'; payload: Partial<User> };

// Initial State
const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,
};

// Auth Reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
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
    case 'LOGIN_SUCCESS':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      };
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      };
    case 'UPDATE_USER':
      return {
        ...state,
        user: state.user ? { ...state.user, ...action.payload } : null,
      };
    default:
      return state;
  }
};

// Auth Context
interface AuthContextType extends AuthState {
  login: (data: LoginForm) => Promise<void>;
  signup: (data: SignupForm) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth Provider
interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Initialize auth state on app start
  useEffect(() => {
    initializeAuth();
  }, []);

  const initializeAuth = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      const token = await storageService.getUserToken();
      const userData = await storageService.getUserData();
      
      if (token && userData) {
        // Validate token with backend (in a real app)
        // For demo, we'll just use stored data
        dispatch({ type: 'LOGIN_SUCCESS', payload: userData });
      } else {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to initialize authentication' });
    }
  };

  const login = async (data: LoginForm) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      // For demo purposes, create a mock user
      // In a real app, you would authenticate with your backend
      const mockUser: User = {
        id: '1',
        email: data.email,
        firstName: 'John',
        lastName: 'Doe',
        kycStatus: 'verified',
        securitySettings: {
          twoFactorEnabled: false,
          biometricEnabled: false,
          sessionTimeout: 30,
          trustedDevices: [],
        },
        preferences: {
          currency: 'usd',
          language: 'en',
          theme: 'dark',
          notifications: {
            priceAlerts: true,
            tradeUpdates: true,
            newsUpdates: true,
            marketUpdates: true,
            securityAlerts: true,
          },
          privacy: {
            hideBalance: false,
            shareAnalytics: true,
            showOnlineStatus: true,
          },
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Store auth data
      const mockToken = 'demo_token_' + Date.now();
      await storageService.storeUserToken(mockToken);
      await storageService.storeUserData(mockUser);

      dispatch({ type: 'LOGIN_SUCCESS', payload: mockUser });
    } catch (error) {
      console.error('Login error:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Invalid email or password' });
    }
  };

  const signup = async (data: SignupForm) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });

      // For demo purposes, create a mock user
      const mockUser: User = {
        id: Date.now().toString(),
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        kycStatus: 'not_started',
        securitySettings: {
          twoFactorEnabled: false,
          biometricEnabled: false,
          sessionTimeout: 30,
          trustedDevices: [],
        },
        preferences: {
          currency: 'usd',
          language: 'en',
          theme: 'dark',
          notifications: {
            priceAlerts: true,
            tradeUpdates: true,
            newsUpdates: true,
            marketUpdates: true,
            securityAlerts: true,
          },
          privacy: {
            hideBalance: false,
            shareAnalytics: true,
            showOnlineStatus: true,
          },
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Store auth data
      const mockToken = 'demo_token_' + Date.now();
      await storageService.storeUserToken(mockToken);
      await storageService.storeUserData(mockUser);

      dispatch({ type: 'LOGIN_SUCCESS', payload: mockUser });
    } catch (error) {
      console.error('Signup error:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to create account' });
    }
  };

  const logout = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      await storageService.removeUserToken();
      await storageService.removeUserData();
      
      dispatch({ type: 'LOGOUT' });
    } catch (error) {
      console.error('Logout error:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to logout' });
    }
  };

  const updateProfile = async (data: Partial<User>) => {
    try {
      if (!state.user) return;

      const updatedUser = { ...state.user, ...data, updatedAt: new Date() };
      await storageService.storeUserData(updatedUser);
      
      dispatch({ type: 'UPDATE_USER', payload: data });
    } catch (error) {
      console.error('Update profile error:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to update profile' });
    }
  };

  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  const value: AuthContextType = {
    ...state,
    login,
    signup,
    logout,
    updateProfile,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;