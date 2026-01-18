import { Ionicons } from '@expo/vector-icons';
import { useLocationValidation } from '@/hooks/useLocationValidation';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { router } from 'expo-router';
import React, { useEffect } from 'react';
import { Alert, BackHandler, StyleSheet, Text, View, Dimensions } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
    runOnJS,
    Easing,
    withRepeat,
    withSequence
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

// Blob Component
const AnimatedBlob = ({ 
  style, 
  color, 
  delay = 0 
}: { 
  style: any, 
  color: string, 
  delay?: number 
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    // Delay start
    const timeout = setTimeout(() => {
      // Periodic animation loop
      translateX.value = withRepeat(
        withSequence(
          withTiming(30, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          withTiming(-20, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      translateY.value = withRepeat(
        withSequence(
          withTiming(-50, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          withTiming(20, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
      scale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.9, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      );
    }, delay);

    return () => clearTimeout(timeout);
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value }
      ],
    };
  });

  return (
    <Animated.View style={[styles.blob, style, { backgroundColor: color }, animatedStyle]} />
  );
};

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const { validateLocation } = useLocationValidation();

  // Animations
  const logoScale = useSharedValue(0.8);
  const logoOpacity = useSharedValue(0);
  const logoRotate = useSharedValue(0); // For looping rotation
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(20);

  const handleFinish = () => {
    if (onFinish) {
       onFinish();
    }
  };

  const handleLocationValidation = async () => {
    const isValid = await validateLocation();
    if (!isValid) {
       // Alert is handled inside validateLocation, if strict mode.
       // Here we might just re-run or exit. 
       // For now, let's assume if it returns, we proceed or retry.
       // If validateLocation returns false (Fake GPS), we don't finish.
    } else {
       handleFinish();
    }
  };

  useEffect(() => {
    // Logo Animation: Scale & Opacity entrance (Slower/Smoother: 800ms)
    logoScale.value = withSpring(1, { damping: 10, mass: 1 });
    logoOpacity.value = withTiming(1, { duration: 800 });

    // Looping Rotation (Sway Effect)
    setTimeout(() => {
        logoRotate.value = withRepeat(
          withSequence(
            withTiming(6, { duration: 2000, easing: Easing.inOut(Easing.quad) }), 
            withTiming(-6, { duration: 4000, easing: Easing.inOut(Easing.quad) }), 
            withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.quad) }) 
          ),
          -1,
          false
        );
    }, 800);


    // Text Animation
    setTimeout(() => {
      textOpacity.value = withTiming(1, { duration: 800 });
      textTranslateY.value = withSpring(0);
    }, 400);

    // Minimum Duration Timer (3.5s)
    // We wait for BOTH the Timer AND the Validation (conceptually)
    // But implementation-wise, let's just trigger validation after timer for simplicity 
    // or run validation parallel and wait for timer.
    // Let's stick to the robust flow: Run timer, THEN validate. 
    // This ensures user sees the splash for at least 3.5s
    const navigationTimer = setTimeout(() => {
      runOnJS(handleLocationValidation)();
    }, 3500);

    return () => {
      clearTimeout(navigationTimer);
    };
  }, []);

  const logoStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: logoScale.value },
        { rotate: `${logoRotate.value}deg` }
      ],
      opacity: logoOpacity.value,
    };
  });

  const textStyle = useAnimatedStyle(() => {
    return {
      opacity: textOpacity.value,
      transform: [{ translateY: textTranslateY.value }],
    };
  });

  return (
    <LinearGradient
      colors={['#2563eb', '#3730a3']} // Blue-600 -> Indigo-800
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      {/* Animated Blobs Background */}
      <View style={styles.backgroundContainer}>
        <AnimatedBlob 
          color="rgba(96, 165, 250, 0.2)" // blue-400/20
          style={{ top: '10%', left: '10%' }} 
        />
        <AnimatedBlob 
          color="rgba(129, 140, 248, 0.2)" // indigo-400/20
          style={{ top: '15%', right: '10%' }}
          delay={2000}
        />
        <AnimatedBlob 
          color="rgba(148, 163, 184, 0.2)" // slate-400/20
          style={{ bottom: '20%', left: '20%' }}
          delay={4000}
        />
      </View>

      {/* Glassmorphic Icon Container */}
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <BlurView intensity={25} tint="light" style={styles.blurContainer}>
          <View style={styles.iconWrapper}>
             <Ionicons name="finger-print-outline" size={64} color="white" />
          </View>
        </BlurView>
      </Animated.View>

      {/* Text Content */}
      <Animated.View style={[styles.textContainer, textStyle]}>
        <Text style={styles.title}>E-Presensi</Text>
        <Text style={styles.subtitle}>
          Sistem Presensi Karyawan{'\n'}Berbasis GPS & Biometrik
        </Text>
      </Animated.View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>© 2026 Banuata Natur</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  backgroundContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    width: width * 0.8, // Large blobs
    height: width * 0.8,
    borderRadius: (width * 0.8) / 2,
    opacity: 1,
  },
  logoContainer: {
    marginBottom: 40,
    borderRadius: 45, // Slightly more rounded
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    backgroundColor: 'rgba(255, 255, 255, 0.1)', // Additional subtle fill
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.25,
    shadowRadius: 25,
    elevation: 15,
  },
  blurContainer: {
    padding: 35, // Larger padding
  },
  iconWrapper: {
    width: 90,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 100,
    height: 100,
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 36, // Larger title
    fontWeight: '800', 
    color: '#ffffff',
    marginBottom: 5,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.85)',
    textAlign: 'center',
    lineHeight: 22,
    fontWeight: '500', // Sligthly bolder
    letterSpacing: 0.2,
  },
  footer: {
    position: 'absolute',
    bottom: 40,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '500',
  },
});
