const fetchGlobalData = async () => {
    try {
      let globalData;
      try {
        globalData = await apiService.getGlobalData();
      } catch (apiError) {
        console.warn('Global data API fetch failed, using demo data:', apiError);
        const { DEMO_GLOBAL_DATA } = await import('../data/demoData');
        globalData = DEMO_GLOBAL_DATA;
      }
      dispatch({ type: 'SET_GLOBAL_DATA', payload: globalData });
    } catch (error) {
      console.error('Error fetching global data:', error);
    }
  };

  const fetchTrendingCoins = async () => {
    try {
      let trending;
      try {
        trending = await apiService.getTrendingCoins();
      } catch (apiError) {
        console.warn('Trending coins API fetch failed, using demo data:', apiError);
        const { DEMO_TRENDING_COINS } = await import('../data/demoData');
        trending = { coins: DEMO_TRENDING_COINS };
      }
      dispatch({ type: 'SET_TRENDING', payload: trending.coins || [] });
    } catch (error) {
      console.error('Error fetching trending coins:', error);
    }
  };