import { useCallback, useEffect, useState } from 'react';
import { Image, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

import Colors from '@/constants/Colors';

interface AnimatedSplashScreenProps {
  isReady: boolean;
  onAnimationComplete: () => void;
}

export function AnimatedSplashScreen({
  isReady,
  onAnimationComplete,
}: AnimatedSplashScreenProps) {
  const [showSplash, setShowSplash] = useState(true);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  // Animation values
  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const containerOpacity = useSharedValue(1);

  const hideSplash = useCallback(() => {
    setShowSplash(false);
    onAnimationComplete();
  }, [onAnimationComplete]);

  // Minimum display time (1.5 seconds)
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinTimeElapsed(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, []);

  // Entry animation - runs immediately
  useEffect(() => {
    // Logo fade in and scale up
    logoOpacity.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.ease),
    });
    logoScale.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.back(1.2)),
    });

    // Text fade in after logo
    textOpacity.value = withDelay(
      400,
      withTiming(1, { duration: 500, easing: Easing.out(Easing.ease) }),
    );
  }, [logoOpacity, logoScale, textOpacity]);

  // Exit animation - only when BOTH app is ready AND minimum time has passed
  useEffect(() => {
    if (isReady && minTimeElapsed) {
      // Fade out everything smoothly
      containerOpacity.value = withTiming(
        0,
        { duration: 500, easing: Easing.in(Easing.ease) },
        (finished) => {
          if (finished) {
            runOnJS(hideSplash)();
          }
        },
      );
    }
  }, [isReady, minTimeElapsed, containerOpacity, hideSplash]);

  const containerStyle = useAnimatedStyle(() => ({
    opacity: containerOpacity.value,
  }));

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
  }));

  if (!showSplash) {
    return null;
  }

  return (
    <Animated.View style={[styles.container, containerStyle]}>
      {/* Main logo */}
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <Image
          source={require('@/assets/images/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>

      {/* App name */}
      <Animated.Text style={[styles.appName, textStyle]}>dues</Animated.Text>
      <Animated.Text style={[styles.tagline, textStyle]}>
        Track what matters
      </Animated.Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.dark.screenBackground,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: Colors.dark.screenBackground,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  appName: {
    marginTop: 24,
    fontSize: 32,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 2,
  },
  tagline: {
    marginTop: 8,
    fontSize: 14,
    color: Colors.dark.tabIconDefault,
    letterSpacing: 1,
  },
});
