import { forwardRef, useCallback, useImperativeHandle, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTokens } from '@/hooks/useTokens';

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
    const { height: windowHeight } = useWindowDimensions();
    const [visible, setVisible] = useState(false);
    const progress = useRef(new Animated.Value(0)).current;
    const isNativeSheet = Platform.OS === 'ios' && size === 'large';

    const animateIn = useCallback(() => {
      progress.setValue(0);
      Animated.timing(progress, {
        toValue: 1,
        duration: 320,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }, [progress]);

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

    const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [windowHeight, 0] });
    const backdropOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 0.35] });

    const handle = (
      <View style={styles.handleArea}>
        <View style={[styles.handle, { backgroundColor: colors.border }]} />
      </View>
    );

    if (isNativeSheet) {
      return (
        <Modal
          animationType="slide"
          presentationStyle="pageSheet"
          visible={visible}
          onRequestClose={handleClose}
          onDismiss={onDismissed}>
          <View style={[styles.page, { backgroundColor: colors.bg }]}>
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
        statusBarTranslucent
        onRequestClose={handleClose}
        onDismiss={onDismissed}>
        <View style={styles.overlay}>
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: '#000', opacity: backdropOpacity }]}
          />
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={handleClose}
            accessibilityRole="button"
            accessibilityLabel="Fechar"
          />
          <Animated.View
            style={[
              { transform: [{ translateY }] },
              size === 'compact' ? styles.compact : styles.container,
              {
                backgroundColor: colors.bg,
                borderTopLeftRadius: radius.lg,
                borderTopRightRadius: radius.lg,
                // Sem escurecer o fundo: a borda e a sombra separam o painel da tela.
                borderColor: colors.border,
                paddingBottom: insets.bottom,
              },
            ]}>
            {handle}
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
  handle: {
    width: 36,
    height: 5,
    borderRadius: 3,
  },
});
