import { ReactNode } from 'react';
import { View } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useWindowControlsInset } from '@/hooks/useResponsive';
import { useThemeColor } from '@/hooks/useThemeColor';

type SafeAreaViewContainerProps = {
  children: ReactNode;
  edges?: Edge[];
};

/** Nas laterais só há área segura com o celular deitado (câmera e cantos): vale sempre. */
const SIDES: Edge[] = ['left', 'right'];

/**
 * Área segura das telas. Com o edge-to-edge (obrigatório no Android desde o SDK 54), o
 * inset de topo já inclui a barra de status nas duas plataformas; somar
 * `StatusBar.currentHeight` no Android dobrava a margem do topo.
 */
export function SafeAreaViewContainer({ children, edges }: SafeAreaViewContainerProps) {
  const colorTheme = useThemeColor();
  const windowControls = useWindowControlsInset();

  return (
    <SafeAreaView
      className={`flex-1 ${colorTheme === 'dark' ? 'bg-dark' : 'bg-light'}`}
      edges={edges ? [...edges, ...SIDES] : undefined}>
      {windowControls ? <View style={{ height: windowControls }} /> : null}
      {children}
    </SafeAreaView>
  );
}
