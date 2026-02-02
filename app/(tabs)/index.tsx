import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';

const baseQuestion = 'Will you be my Valentine?';

const noResponses = [
  'Are you sure? 🤔',
  'Really sure? 😐',
  'Not happening. 😏',
  'Come on, say yes. 🙃',
  'Last chance to rethink. ⏳',
  'Let the sparks happen. 🎇',
  'Don’t leave me hanging. 🖤',
];

type Spark = {
  left: number;
  top: number;
  color: string;
  icon: string;
  delay: number;
};

export default function HomeScreen() {
  const { width, height } = Dimensions.get('window');

  const sparks = useMemo<Spark[]>(() => {
    const colors = ['#ff3c8c', '#c084fc', '#ff7eb9', '#9f7aea', '#ff4d6d', '#7dd3fc'];
    const icons = ['✨', '💜', '💖', '🎇', '🎆', '🕯️', '🌌'];
    return Array.from({ length: 64 }, (_, i) => ({
      left: Math.random() * width,
      top: Math.random() * height,
      color: colors[i % colors.length],
      icon: icons[i % icons.length],
      delay: Math.random() * 420,
    }));
  }, [width, height]);

  const [noCount, setNoCount] = useState(0);
  const [noLabel, setNoLabel] = useState('No');
  const [fireworks, setFireworks] = useState(false);
  const [noSize, setNoSize] = useState({ width: 120, height: 48 });

  const sparkValues = useRef<Animated.Value[]>(sparks.map(() => new Animated.Value(0))).current;
  const dodgeValue = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const fireworkLoop = useRef<Animated.CompositeAnimation | null>(null);
  const pulse = useRef(new Animated.Value(0)).current;
  const loveMessage = useRef(new Animated.Value(0)).current;

  const floatingHearts = useMemo(
    () =>
      Array.from({ length: 14 }, () => ({
        left: Math.random() * width,
        top: Math.random() * height,
        size: 16 + Math.random() * 18,
        drift: 12 + Math.random() * 18,
        duration: 2200 + Math.random() * 1600,
      })),
    [width, height]
  );
  const heartValues = useRef(floatingHearts.map(() => new Animated.Value(0))).current;

  const twinkles = useMemo(
    () =>
      Array.from({ length: 24 }, () => ({
        left: Math.random() * width,
        top: Math.random() * height,
        size: 6 + Math.random() * 6,
        duration: 1400 + Math.random() * 1200,
      })),
    [width, height]
  );
  const twinkleValues = useRef(twinkles.map(() => new Animated.Value(0))).current;

  const handleYes = () => {
    setFireworks(true);
    setNoCount(0);
    setNoLabel('No');
    triggerFireworks();
    Animated.sequence([
      Animated.timing(loveMessage, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(loveMessage, { toValue: 0.3, duration: 1400, useNativeDriver: true }),
          Animated.timing(loveMessage, { toValue: 1, duration: 1400, useNativeDriver: true }),
        ])
      ),
    ]).start();
  };

  const handleNo = () => {
    Haptics.selectionAsync();
    const nextCount = noCount + 1;
    const nextMessage = noResponses[(nextCount - 1) % noResponses.length];
    setNoCount(nextCount);
    setNoLabel(nextMessage);

    const horizontalMargin = 28;
    const availableX = width / 2 - noSize.width - horizontalMargin;
    const minX = Math.max(40, availableX * 0.15); // keep it to the right of center
    const maxX = Math.max(minX + 12, availableX);

    const verticalMargin = 32;
    const availableY = height / 2 - noSize.height - verticalMargin;
    const maxY = Math.max(32, Math.min(availableY, height * 0.18));

    const targetX = minX + Math.random() * (maxX - minX);
    const targetY = (Math.random() - 0.5) * 2 * maxY;

    Animated.spring(dodgeValue, {
      toValue: { x: targetX, y: targetY },
      useNativeDriver: true,
      speed: 16,
      bounciness: 14,
    }).start();
  };

  const triggerFireworks = () => {
    sparkValues.forEach((value) => value.setValue(0));

    const sequence = Animated.stagger(
      60,
      sparkValues.map((value, idx) =>
        Animated.sequence([
          Animated.delay(sparks[idx].delay),
          Animated.timing(value, { toValue: 1, duration: 520, useNativeDriver: true }),
          Animated.timing(value, { toValue: 0, duration: 380, useNativeDriver: true }),
        ])
      )
    );

    fireworkLoop.current?.stop();
    fireworkLoop.current = Animated.loop(sequence);
    fireworkLoop.current.start();
  };

  useEffect(() => {
    return () => fireworkLoop.current?.stop();
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1200, useNativeDriver: true }),
      ])
    ).start();

    heartValues.forEach((val, idx) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(val, {
            toValue: 1,
            duration: floatingHearts[idx].duration,
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: floatingHearts[idx].duration,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });

    twinkleValues.forEach((val, idx) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(val, {
            toValue: 1,
            duration: twinkles[idx].duration,
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0.15,
            duration: twinkles[idx].duration,
            useNativeDriver: true,
          }),
        ])
      ).start();
    });
  }, [floatingHearts, heartValues, pulse, twinkleValues, twinkles]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" />

      {fireworks ? (
        <View style={styles.fireworkLayer} pointerEvents="none">
          <Animated.View
            style={[
              styles.loveMessageWrap,
              {
                opacity: loveMessage,
              },
            ]}>
            <Text style={styles.loveMessage}>Forever yours ✨</Text>
          </Animated.View>
          {sparks.map((spark, index) => {
            const animated = sparkValues[index];
            const scale = animated.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1.4] });
            const opacity = animated.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
            const translateY = animated.interpolate({
              inputRange: [0, 1],
              outputRange: [0, (Math.random() - 0.5) * 40],
            });

            return (
              <Animated.Text
                key={index}
                style={[
                  styles.spark,
                  {
                    color: spark.color,
                    transform: [
                      { translateY },
                      { scale },
                      { rotate: `${index % 2 === 0 ? 12 : -14}deg` },
                    ],
                    opacity,
                    textShadowColor: spark.color,
                    textShadowOffset: { width: 0, height: 0 },
                    textShadowRadius: 16,
                    left: spark.left,
                    top: spark.top,
                  },
                ]}>
                {spark.icon}
              </Animated.Text>
            );
          })}
        </View>
      ) : (
        <>
          <View style={styles.background}>
            <View style={[styles.blob, styles.blobPink]} />
            <View style={[styles.blob, styles.blobPurple]} />
            <View style={[styles.blob, styles.blobBlue]} />
            <View style={styles.vignette} />
            {floatingHearts.map((heart, idx) => {
              const translateY = heartValues[idx].interpolate({
                inputRange: [0, 1],
                outputRange: [-heart.drift, heart.drift],
              });
              const opacity = heartValues[idx].interpolate({
                inputRange: [0, 1],
                outputRange: [0.15, 0.5],
              });
              return (
                <Animated.Text
                  key={`heart-${idx}`}
                  style={[
                    styles.floatingHeart,
                    {
                      left: heart.left,
                      top: heart.top,
                      fontSize: heart.size,
                      transform: [{ translateY }],
                      opacity,
                    },
                  ]}>
                  ❤︎
                </Animated.Text>
              );
            })}
            {twinkles.map((twinkle, idx) => {
              const opacity = twinkleValues[idx].interpolate({
                inputRange: [0, 1],
                outputRange: [0.05, 0.9],
              });
              return (
                <Animated.Text
                  key={`twinkle-${idx}`}
                  style={[
                    styles.twinkle,
                    {
                      left: twinkle.left,
                      top: twinkle.top,
                      fontSize: twinkle.size,
                      opacity,
                    },
                  ]}>
                  ✦
                </Animated.Text>
              );
            })}
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>{baseQuestion}</Text>
            <View style={styles.buttons}>
              <Animated.View
                style={[
                  styles.buttonGlow,
                  {
                    opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }),
                    transform: [
                      {
                        scale: pulse.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.98, 1.04],
                        }),
                      },
                    ],
                  },
                ]}>
                <Pressable onPress={handleYes} style={({ pressed }) => [styles.button, styles.yesButton, pressed && styles.buttonPressed]}>
                  <Text style={styles.yesText}>Yes! 💝</Text>
                </Pressable>
              </Animated.View>
              <Animated.View style={[styles.dodgeWrap, { transform: [{ translateX: dodgeValue.x }, { translateY: dodgeValue.y }] }]}>
                <Pressable
                  onLayout={(e) =>
                    setNoSize({
                      width: e.nativeEvent.layout.width,
                      height: e.nativeEvent.layout.height,
                    })
                  }
                  onPress={handleNo}
                  style={({ pressed }) => [styles.button, styles.noButton, pressed && styles.buttonPressed]}>
                  <Text style={styles.noText}>{noLabel}</Text>
                </Pressable>
              </Animated.View>
            </View>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0b0817',
    alignItems: 'center',
    justifyContent: 'center',
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  loveMessageWrap: {
    position: 'absolute',
    width: '100%',
    alignItems: 'center',
    top: '38%',
  },
  loveMessage: {
    fontSize: 38,
    fontWeight: '900',
    color: '#ffe4ff',
    textShadowColor: '#ff3c8c',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
    letterSpacing: 1.2,
  },
  twinkle: {
    position: 'absolute',
    color: '#fbe6ff',
  },
  blob: {
    position: 'absolute',
    width: 280,
    height: 280,
    borderRadius: 140,
    opacity: 0.3,
    transform: [{ rotate: '12deg' }],
  },
  blobPink: {
    backgroundColor: '#2a0f24',
    top: -60,
    left: -80,
  },
  blobPurple: {
    backgroundColor: '#1c1233',
    right: -70,
    top: 10,
  },
  blobBlue: {
    backgroundColor: '#13203a',
    bottom: -120,
    left: -10,
    transform: [{ rotate: '-22deg' }],
  },
  vignette: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  floatingHeart: {
    position: 'absolute',
    fontSize: 120,
    color: '#3b1a2e',
    top: 80,
    left: 20,
    transform: [{ rotate: '-10deg' }],
  },
  heartRight: {
    top: undefined,
    bottom: 60,
    right: 24,
    left: undefined,
    transform: [{ rotate: '8deg' }],
  },
  card: {
    width: '88%',
    maxWidth: 520,
    backgroundColor: 'rgba(20, 15, 30, 0.92)',
    borderRadius: 28,
    paddingVertical: 34,
    paddingHorizontal: 28,
    shadowColor: '#ff3c8c',
    shadowOffset: { width: 0, height: 14 },
    shadowOpacity: 0.18,
    shadowRadius: 26,
    elevation: 8,
    alignItems: 'center',
    gap: 18,
  },
  title: {
    fontSize: 30,
    textAlign: 'center',
    color: '#f7e8ff',
    fontWeight: '800',
    lineHeight: 36,
  },
  buttons: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonGlow: {
    borderRadius: 20,
    padding: 4,
    backgroundColor: 'rgba(230, 57, 143, 0.18)',
  },
  button: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 3,
  },
  dodgeWrap: {
    position: 'relative',
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  yesButton: {
    backgroundColor: '#e6398f',
  },
  noButton: {
    backgroundColor: '#1d1328',
    borderWidth: 2,
    borderColor: '#e6398f',
  },
  yesText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
  },
  noText: {
    color: '#e6398f',
    fontSize: 18,
    fontWeight: '800',
  },
  fireworkLayer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },
  spark: {
    position: 'absolute',
    fontSize: 36,
  },
});
