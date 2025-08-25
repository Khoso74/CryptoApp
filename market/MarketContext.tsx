const fetchMarketData = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      
      let coins;
      try {
        coins = await apiService.getCoinsMarkets(
          MARKET_CONFIG.DEFAULT_CURRENCY,
          undefined,
          'market_cap_desc',
          MARKET_CONFIG.TOP_COINS_LIMIT,
          1,
          true,
          '24h,7d,30d'
        );
      } catch (apiError) {
        console.warn('API fetch failed, using demo data:', apiError);
        // Use demo data as fallback
        const { DEMO_COINS } = await import('../data/demoData');
        coins = DEMO_COINS;
      }

      dispatch({ type: 'SET_COINS', payload: coins });
      dispatch({ type: 'SET_LAST_UPDATED', payload: new Date() });
    } catch (error) {
      console.error('Error fetching market data:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to fetch market data' });
    }
  };