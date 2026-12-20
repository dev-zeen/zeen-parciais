import { ReactNode } from 'react';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { useThemeColor } from '@/hooks/useThemeColor';

type SafeAreaViewContainerProps = {
  children: ReactNode;
  edges?: Edge[];
};

/**
 * Área segura das telas. Com o edge-to-edge (obrigatório no Android desde o SDK 54), o
 * inset de topo já inclui a barra de status nas duas plataformas; somar
 * `StatusBar.currentHeight` no Android dobrava a margem do topo.
 */
export function SafeAreaViewContainer({ children, edges }: SafeAreaViewContainerProps) {
  const colorTheme = useThemeColor();

  return (
    <SafeAreaView
      className={`flex-1 ${colorTheme === 'dark' ? 'bg-dark' : 'bg-light'}`}
      edges={edges}>
      {children}
    </SafeAreaView>
  );
}
