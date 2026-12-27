import type { ModalProps } from 'react-native';

/**
 * No iOS o Modal do React Native só aceita retrato por padrão: aberto com o aparelho deitado,
 * ele vira a tela. Todo `<Modal>` precisa receber esta lista em `supportedOrientations`.
 */
export const MODAL_ORIENTATIONS: ModalProps['supportedOrientations'] = [
  'portrait',
  'portrait-upside-down',
  'landscape-left',
  'landscape-right',
];
