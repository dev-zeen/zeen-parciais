import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MODAL_ORIENTATIONS } from '@/constants/Modal';
import { useResponsive } from '@/hooks/useResponsive';
import { contentWidth } from '@/styles/tokens';
import { useTokens } from '@/hooks/useTokens';

const DRAG_CLOSE_DISTANCE = 80;
const DRAG_CLOSE_VELOCITY = 0.8;

/** Maior área segura inferior do iPhone (sem barra de abas). */
const IOS_HOME_INDICATOR = 34;

type BottomSheetProps = {
  children: React.ReactNode;
  /** Mantido por compatibilidade; a altura é definida pela plataforma. */
  snapPoints?: string[];
  enablePanDownToClose?: boolean;
  /** Chamado assim que o fechamento é pedido (botão, gesto ou toque fora). */
  onClose?: () => void;
  /**
   * Chamado quando o sheet terminou de sair da tela. No iOS um modal novo só pode
   * ser apresentado depois disso; no Android é chamado junto com `onClose`.
   */
  onDismissed?: () => void;
  /**
   * `compact`: painel com a altura do conteúdo (até 90%) nas duas plataformas, para menus
   * curtos. `large` (padrão): sheet de página inteira no iOS e 90% no Android.
   */
  size?: 'large' | 'compact';
};

export type BottomSheetRef = {
  snapToIndex: (index: number) => void;
  close: () => void;
};

/**
 * iOS: sheet nativo do sistema (pageSheet), com gesto de arrastar para fechar e o
 * material da versão do iOS em uso.
 * Android: painel inferior com alça, fechado pelo botão/gesto de voltar ou toque fora.
 */
export const BottomSheet = forwardRef<BottomSheetRef, BottomSheetProps>(
  ({ children, onClose, onDismissed, size = 'large' }, ref) => {
    const { colors, radius } = useTokens();
    const insets = useSafeAreaInsets();
    // Dentro de uma aba, a área segura do iOS soma a barra de abas, que o sheet já cobre.
    const bottomInset =
      Platform.OS === 'ios' ? Math.min(insets.bottom, IOS_HOME_INDICATOR) : insets.bottom;
    const { height: windowHeight } = useWindowDimensions();
    const { isWide, isShort } = useResponsive();
    // Com espaço sobrando (iPad), o menu curto vira um cartão no centro da tela.
    const isDialog = size === 'compact' && isWide && !isShort;
    const [visible, setVisible] = useState(false);
    const progress = useRef(new Animated.Value(0)).current;
    const dragY = useRef(new Animated.Value(0)).current;
    const isNativeSheet = Platform.OS === 'ios' && size === 'large';

    const animateIn = useCallback(() => {
      dragY.setValue(0);
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }, [dragY, progress]);

    const handleClose = useCallback(() => {
      if (onClose) onClose();
      if (isNativeSheet) {
        setVisible(false);
        return;
      }
      Animated.timing(progress, {
        toValue: 0,
        duration: 240,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(() => {
        setVisible(false);
        if (Platform.OS !== 'ios' && onDismissed) onDismissed();
      });
    }, [isNativeSheet, onClose, onDismissed, progress]);

    useImperativeHandle(ref, () => ({
      snapToIndex: (index: number) => {
        if (index >= 0) {
          setVisible(true);
          if (!isNativeSheet) animateIn();
        }
      },
      close: handleClose,
    }));

    // Arrastar para baixo fecha o painel: a alça responde de imediato e o resto do painel
    // (cabeçalho, rodapé) assim que o gesto fica vertical. A rolagem interna continua com o
    // ScrollView, que pega o gesto antes. Um arrasto curto volta para o lugar.
    const handleCloseRef = useRef(handleClose);
    handleCloseRef.current = handleClose;
    const panResponder = useMemo(
      () =>
        PanResponder.create({
          onMoveShouldSetPanResponder: (_, gesture) =>
            gesture.dy > 6 && Math.abs(gesture.dy) > Math.abs(gesture.dx),
          onStartShouldSetPanResponder: () => true,
          onPanResponderMove: (_, gesture) => dragY.setValue(Math.max(0, gesture.dy)),
          onPanResponderRelease: (_, gesture) => {
            if (gesture.dy > DRAG_CLOSE_DISTANCE || gesture.vy > DRAG_CLOSE_VELOCITY) {
              handleCloseRef.current();
              return;
            }
            Animated.spring(dragY, { toValue: 0, useNativeDriver: true, bounciness: 4 }).start();
          },
          onPanResponderTerminate: () =>
            Animated.spring(dragY, { toValue: 0, useNativeDriver: true }).start(),
        }),
      [dragY]
    );

    const panelPanHandlers = useMemo(
      () => ({ ...panResponder.panHandlers, onStartShouldSetResponder: undefined }),
      [panResponder]
    );

    const translateY = Animated.add(
      progress.interpolate({ inputRange: [0, 1], outputRange: [windowHeight, 0] }),
      dragY
    );
    const backdropOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] });

    const handle = (
      <View style={styles.handleArea}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
      </View>
    );

    const draggableHandle = (
      <View
        {...panResponder.panHandlers}
        style={styles.dragArea}
        accessibilityRole="button"
        accessibilityLabel="Fechar"
        accessibilityHint="Arraste para baixo ou toque duas vezes para fechar"
        onAccessibilityTap={handleClose}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
      </View>
    );

    if (isNativeSheet) {
      return (
        <Modal
          animationType="slide"
          presentationStyle="pageSheet"
          visible={visible}
          supportedOrientations={MODAL_ORIENTATIONS}
          onRequestClose={handleClose}
          onDismiss={onDismissed}>
          <View
            style={[
              styles.page,
              {
                backgroundColor: colors.background,
                // Celular deitado: o sheet ocupa a tela toda, inclusive ao lado da câmera
                paddingLeft: insets.left,
                paddingRight: insets.right,
              },
            ]}>
            {handle}
            {children}
          </View>
        </Modal>
      );
    }

    return (
      <Modal
        animationType="none"
        transparent
        visible={visible}
        supportedOrientations={MODAL_ORIENTATIONS}
        statusBarTranslucent
        onRequestClose={handleClose}
        onDismiss={onDismissed}>
        <View style={[styles.overlay, isDialog && styles.overlayDialog]}>
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: colors.shadow, opacity: backdropOpacity },
            ]}
          />
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar"
          />
          <Animated.View
            {...panelPanHandlers}
            style={[
              { transform: [{ translateY }] },
              size === 'compact' ? styles.compact : styles.container,
              {
                backgroundColor: colors.background,
                borderTopLeftRadius: radius.lg,
                borderTopRightRadius: radius.lg,
                // Sem escurecer o fundo: a borda e a sombra separam o painel da tela.
                borderColor: colors.border,
                paddingBottom: isDialog ? 0 : bottomInset,
              },
              isWide && contentWidth.form,
              isDialog && { borderRadius: radius.lg, borderWidth: StyleSheet.hairlineWidth },
            ]}>
            {draggableHandle}
            {children}
          </Animated.View>
        </View>
      </Modal>
    );
  }
);

BottomSheet.displayName = 'BottomSheet';

const styles = StyleSheet.create({
  page: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlayDialog: {
    justifyContent: 'center',
  },
  container: {
    height: '90%',
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 16,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
  },
  compact: {
    maxHeight: '90%',
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 16,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: -4 },
  },
  handleArea: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  dragArea: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 10,
  },
  handle: {
    width: 36,
    height: 5,
    borderRadius: 3,
  },
});
