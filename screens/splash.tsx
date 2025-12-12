import React, { useEffect } from 'react';
import { SafeAreaView, View, StyleSheet, Image } from 'react-native';

type SplashScreenProps = {
  /** Called when the splash should dismiss (e.g., timer elapsed) */
  onFinish?: () => void;
  /** Duration in ms before calling onFinish. Default 2000ms */
  durationMs?: number;
};

/**
 * Simple branded splash. Shows a centered image and a subtle loader.
 * Uses an optional timer to notify the parent when it should dismiss.
 */
export default function SplashScreen({ onFinish, durationMs = 2000 }: SplashScreenProps) {
  useEffect(() => {
    if (!onFinish) return;
    const timer = setTimeout(onFinish, durationMs);
    return () => clearTimeout(timer);
  }, [durationMs, onFinish]);

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.content}>
      
          <Image source={require('../assets/icon.png')} style={styles.image} resizeMode="contain" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  image: {
    width: 180,
    height: 180,
    borderRadius: 24,
  },
});

