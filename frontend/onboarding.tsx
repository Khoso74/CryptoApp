import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '../../src/components/ui/Button';
import { Card } from '../../src/components/ui/Card';
import { COLORS, SPACING, TYPOGRAPHY, BORDER_RADIUS } from '../../src/constants';

const { width } = Dimensions.get('window');

const slides = [
  {
    id: 1,
    title: 'Welcome to TradeX',
    subtitle: 'Your Premier Crypto Exchange',
    description: 'Trade cryptocurrencies with professional-grade tools, real-time market data, and enterprise security.',
    icon: 'trending-up',
    color: COLORS.primary[500],
  },
  {
    id: 2,
    title: 'Advanced Trading',
    subtitle: 'Professional Tools',
    description: 'Access advanced charting, multiple order types, and real-time portfolio tracking with institutional-grade features.',
    icon: 'analytics',
    color: COLORS.success,
  },
  {
    id: 3,
    title: 'Secure & Reliable',
    subtitle: 'Enterprise Security',
    description: 'Your assets are protected with bank-level security, multi-factor authentication, and cold storage.',
    icon: 'shield-checkmark',
    color: COLORS.warning,
  },
];

export default function OnboardingScreen() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      const nextSlide = currentSlide + 1;
      setCurrentSlide(nextSlide);
      scrollViewRef.current?.scrollTo({
        x: nextSlide * width,
        animated: true,
      });
    } else {
      router.replace('/(auth)/login');
    }
  };

  const handleSkip = () => {
    router.replace('/(auth)/login');
  };

  const handleScroll = (event: any) => {
    const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentSlide(slideIndex);
  };

  const renderSlide = (slide: typeof slides[0], index: number) => (
    <View key={slide.id} style={[styles.slide, { width }]}>
      <View style={styles.slideContent}>
        <View style={[styles.iconContainer, { backgroundColor: slide.color + '20' }]}>
          <Ionicons name={slide.icon as any} size={64} color={slide.color} />
        </View>
        
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.subtitle}>{slide.subtitle}</Text>
        <Text style={styles.description}>{slide.description}</Text>
      </View>
    </View>
  );

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {slides.map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            {
              backgroundColor: currentSlide === index ? COLORS.primary[500] : COLORS.dark[600],
              width: currentSlide === index ? 24 : 8,
            },
          ]}
        />
      ))}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>TradeX</Text>
        </View>
        <Button
          title="Skip"
          variant="ghost"
          size="sm"
          onPress={handleSkip}
        />
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {slides.map(renderSlide)}
      </ScrollView>

      <View style={styles.footer}>
        {renderDots()}
        
        <View style={styles.buttonContainer}>
          <Button
            title={currentSlide === slides.length - 1 ? 'Get Started' : 'Next'}
            variant="primary"
            size="lg"
            fullWidth
            onPress={handleNext}
            icon={
              <Ionicons 
                name={currentSlide === slides.length - 1 ? 'rocket' : 'arrow-forward'} 
                size={20} 
                color="#FFFFFF" 
              />
            }
            iconPosition="right"
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.dark[950],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
  },
  logo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoText: {
    ...TYPOGRAPHY['2xl'],
    color: COLORS.primary[500],
    fontWeight: 'bold',
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
  },
  slideContent: {
    alignItems: 'center',
    maxWidth: 320,
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING['3xl'],
  },
  title: {
    ...TYPOGRAPHY['3xl'],
    color: COLORS.dark[50],
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  subtitle: {
    ...TYPOGRAPHY.lg,
    color: COLORS.primary[400],
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  description: {
    ...TYPOGRAPHY.base,
    color: COLORS.dark[300],
    textAlign: 'center',
    lineHeight: 24,
  },
  footer: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING['3xl'],
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  buttonContainer: {
    width: '100%',
  },
});