import { Image, ImageURISource } from 'react-native';

/**
 * Fontes remotas (escudo da API) já criadas, por URL. Reaproveitar o mesmo objeto evita que o
 * `<Image>` receba uma fonte "nova" a cada render; o `Image.prefetch` roda uma vez por URL e deixa
 * a imagem no cache nativo (memória + disco) antes de ela aparecer na tela.
 */
const remoteSources = new Map<string, ImageURISource>();

/** Escudo de um clube: sempre a URL que vem da API, com cache. Sem URL, `undefined`. */
export function getClubShield(uri: string | null | undefined): ImageURISource | undefined {
  if (!uri) return undefined;
  let source = remoteSources.get(uri);
  if (!source) {
    source = { uri, cache: 'force-cache' };
    remoteSources.set(uri, source);
    Image.prefetch(uri).catch(() => {});
  }
  return source;
}
