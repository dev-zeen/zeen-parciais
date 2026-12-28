import { SplashScreen } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, useWindowDimensions } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';

import {
  SPLASH_GROUND,
  SPLASH_GROUND_BOX,
  SPLASH_MARK,
  SPLASH_MARK_BOX,
} from '@/constants/SplashArt';

/** Cores da arte (as mesmas do ícone e do splash nativo em app.json). */
const SPLASH_BACKGROUND = '#FF8A00';
const SPLASH_GROUND_FILL = '#E67300';
const SPLASH_GROUND_LINE = '#FFA53D';
const SPLASH_MARK_FILL = '#FFFFFF';
/** Largura do símbolo em pontos: igual a `imageWidth` do expo-splash-screen em app.json. */
const MARK_WIDTH = 160;
const MARK_HEIGHT = (MARK_WIDTH * SPLASH_MARK_BOX.height) / SPLASH_MARK_BOX.width;

type AnimatedSplashProps = {
  onFinish: () => void;
};

/**
 * Splash animada desenhada a partir do ícone do app.
 *
 * O primeiro quadro é igual ao splash nativo (fundo laranja + símbolo no centro, mesmo
 * tamanho), então a troca não aparece: o nativo só some depois do layout desta tela.
 * Em seguida o gramado sobe pela base, o símbolo pulsa e a tela some revelando o app.
 * Com "Reduzir movimento" ligado, o gramado já aparece no lugar e a tela só esmaece.
 */
export function AnimatedSplash({ onFinish }: AnimatedSplashProps) {
  const { width } = useWindowDimensions();
  const groundHeight = (width * SPLASH_GROUND_BOX.height) / SPLASH_GROUND_BOX.width;

  // Valores animados estáveis entre renders (useState com inicializador, sem ler ref no render).
  // 1 = gramado escondido abaixo da tela, 0 = no lugar.
  const [groundOffset] = useState(() => new Animated.Value(1));
  const [logoScale] = useState(() => new Animated.Value(1));
  const [opacity] = useState(() => new Animated.Value(1));
  const started = useRef(false);

  const start = useCallback(async () => {
    if (started.current) return;
    started.current = true;

    await SplashScreen.hideAsync().catch(() => undefined);
    const reduceMotion = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);

    const fadeOut = Animated.timing(opacity, {
      toValue: 0,
      duration: 320,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    });

    if (reduceMotion) {
      groundOffset.setValue(0);
      Animated.sequence([Animated.delay(500), fadeOut]).start(() => onFinish());
      return;
    }

    const groundIn = Animated.timing(groundOffset, {
      toValue: 0,
      duration: 650,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    const logoPulse = Animated.sequence([
      Animated.delay(400),
      Animated.timing(logoScale, {
        toValue: 1.06,
        duration: 220,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 260,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    const exit = Animated.parallel([
      fadeOut,
      Animated.timing(logoScale, {
        toValue: 1.12,
        duration: 320,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    ]);

    Animated.sequence([Animated.parallel([groundIn, logoPulse]), Animated.delay(350), exit]).start(
      () => onFinish()
    );
  }, [groundOffset, logoScale, onFinish, opacity]);

  // Garantia: se o layout não disparar, a splash não prende o usuário.
  useEffect(() => {
    const timer = setTimeout(start, 1500);
    return () => clearTimeout(timer);
  }, [start]);

  const { field, sideline, centerCircle, centerSpot, halfwayLine, lineWidth } = SPLASH_GROUND;

  return (
    <Animated.View
      accessible
      accessibilityLabel="Fantasy BR"
      onLayout={start}
      style={[StyleSheet.absoluteFill, styles.container, { opacity }]}>
      {/* Gramado: faixa de baixo do ícone, na largura da tela, subindo pela base */}
      <Animated.View
        style={[
          styles.ground,
          {
            height: groundHeight,
            transform: [{ translateY: Animated.multiply(groundOffset, groundHeight) }],
          },
        ]}>
        <Svg
          width={width}
          height={groundHeight}
          viewBox={`${SPLASH_GROUND_BOX.x} ${SPLASH_GROUND_BOX.y} ${SPLASH_GROUND_BOX.width} ${SPLASH_GROUND_BOX.height}`}>
          <Ellipse {...field} fill={SPLASH_GROUND_FILL} />
          <Ellipse {...sideline} fill="none" stroke={SPLASH_GROUND_LINE} strokeWidth={lineWidth} />
          <Ellipse
            {...centerCircle}
            fill="none"
            stroke={SPLASH_GROUND_LINE}
            strokeWidth={lineWidth}
          />
          <Path d={halfwayLine} fill={SPLASH_GROUND_LINE} />
          <Ellipse {...centerSpot} fill={SPLASH_GROUND_LINE} />
        </Svg>
      </Animated.View>

      {/* Símbolo no centro: mesmo tamanho e posição do splash nativo */}
      <Animated.View style={{ transform: [{ scale: logoScale }] }}>
        <Svg
          width={MARK_WIDTH}
          height={MARK_HEIGHT}
          viewBox={`${SPLASH_MARK_BOX.x} ${SPLASH_MARK_BOX.y} ${SPLASH_MARK_BOX.width} ${SPLASH_MARK_BOX.height}`}>
          {SPLASH_MARK.map((d, index) => (
            <Path key={`mark-${index}`} d={d} fill={SPLASH_MARK_FILL} />
          ))}
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  ground: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  container: {
    backgroundColor: SPLASH_BACKGROUND,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    zIndex: 1000,
    elevation: 1000,
  },
});
