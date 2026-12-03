import { Image, ImageSourcePropType, ImageURISource } from 'react-native';

/**
 * Escudos oficiais dos clubes da Série A, indexados pela sigla (`abreviacao`) da API do Cartola.
 * Os escudos de 2026 servidos pela API são genéricos; estes vêm de football-logos.cc (144x144, WebP).
 * Clubes fora da lista (ex.: siglas repetidas em outras divisões) continuam com o escudo da API.
 * Os escudos são marcas registradas dos respectivos clubes.
 */
export const CLUB_SHIELDS: Record<string, ImageSourcePropType> = {
  BAH: require('@/assets/images/escudos/BAH.webp'),
  BOT: require('@/assets/images/escudos/BOT.webp'),
  CAM: require('@/assets/images/escudos/CAM.webp'),
  CAP: require('@/assets/images/escudos/CAP.webp'),
  CFC: require('@/assets/images/escudos/CFC.webp'),
  CHA: require('@/assets/images/escudos/CHA.webp'),
  COR: require('@/assets/images/escudos/COR.webp'),
  CRU: require('@/assets/images/escudos/CRU.webp'),
  FLA: require('@/assets/images/escudos/FLA.webp'),
  FLU: require('@/assets/images/escudos/FLU.webp'),
  GRE: require('@/assets/images/escudos/GRE.webp'),
  INT: require('@/assets/images/escudos/INT.webp'),
  MIR: require('@/assets/images/escudos/MIR.webp'),
  PAL: require('@/assets/images/escudos/PAL.webp'),
  RBB: require('@/assets/images/escudos/RBB.webp'),
  REM: require('@/assets/images/escudos/REM.webp'),
  SAN: require('@/assets/images/escudos/SAN.webp'),
  SAO: require('@/assets/images/escudos/SAO.webp'),
  VAS: require('@/assets/images/escudos/VAS.webp'),
  VIT: require('@/assets/images/escudos/VIT.webp'),
};

/**
 * Fontes remotas (escudo da API) já criadas, por URL. Reaproveitar o mesmo objeto evita que o
 * `<Image>` receba uma fonte "nova" a cada render; o `Image.prefetch` roda uma vez por URL e deixa
 * a imagem no cache nativo (memória + disco) antes de ela aparecer na tela.
 */
const remoteSources = new Map<string, ImageURISource>();

function remoteSource(uri: string): ImageURISource {
  let source = remoteSources.get(uri);
  if (!source) {
    source = { uri, cache: 'force-cache' };
    remoteSources.set(uri, source);
    Image.prefetch(uri).catch(() => {});
  }
  return source;
}

/**
 * Fonte do escudo de um clube: o oficial do mapa quando a sigla é conhecida (vai no bundle do app,
 * não depende de rede), senão a URL da API (como antes), com cache. Sem nenhum dos dois, `undefined`.
 */
export function getClubShield(
  sigla: string | null | undefined,
  fallbackUri: string | null | undefined
): ImageSourcePropType | undefined {
  const local = sigla ? CLUB_SHIELDS[sigla.toUpperCase()] : undefined;
  if (local) return local;
  return fallbackUri ? remoteSource(fallbackUri) : undefined;
}
