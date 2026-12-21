<div align="center">
  <img src="assets/images/icon.png" alt="Fantasy BR" width="160"/>

# Fantasy BR

**O fantasy game do Brasileirão da DevZeen: escalação, parciais ao vivo e ligas**

![Version](https://img.shields.io/badge/version-0.7.0-blue.svg)
![React Native](https://img.shields.io/badge/React%20Native-0.88-61dafb.svg)
![Expo](https://img.shields.io/badge/Expo%20SDK-58-000020.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6.svg)
![License](https://img.shields.io/badge/license-Private-red.svg)

</div>

---

## Sobre

App iOS e Android do Fantasy BR: montar o time, acompanhar a rodada ao vivo e disputar ligas
(clássica, pontos corridos e mata-mata) com os amigos. Login, mercado, escalação, parciais e
ligas vêm da API do Fantasy BR; o app não depende mais do Cartola.

As regras de negócio (pontuação, capitão, reservas, ligas, polling, autenticação) estão em
**[docs/funcionalidades-e-regras.md](docs/funcionalidades-e-regras.md)**.

## Funcionalidades

### Rodada ao vivo

- Parciais do seu time e dos jogadores, atualizadas a cada 30 s com o mercado fechado.
- Classificação da liga recalculada ao vivo, com ▲▼ de posições ganhas na rodada.
- Diferenciais contra um rival: jogadores exclusivos de cada um e o peso dos capitães.

### Escalação

- Campinho interativo com 7 formações, capitão (×1,5) e banco de reservas.
- **Raio-X da escalação:** projeção de pontos, mando, quantos titulares devem valorizar, capitão sugerido e jogadores em risco com atalho para "Trocar".
- Alertas na home: mercado fechando, time sem capitão, titular sem jogo e jogador em dúvida.
- **Lembretes no celular** 24h, 2h e 30min antes do fechamento do mercado.

### Mercado

- Filtros por status, clube, preço, saldo e média; busca sem acento.
- Mínimo para valorizar, confronto da rodada e % de escalação.
- Comparar dois jogadores lado a lado (segurar o card).

### Planejamento

- Calendário de dificuldade dos confrontos nas próximas 5 rodadas (aba Rodada).
- Histórico da temporada no perfil: gráfico, melhor e pior rodada.

### Ligas

- Clássicas, mata-mata e pontos corridos: criação, convites, pedidos e administração.
- Tela do adversário com temporada, confronto direto e escalação por rodada.

### Compartilhar

- Escalação atual como imagem (aba Time).
- Qualquer liga como imagem: classificação, chaves do mata-mata ou tabela de pontos corridos, em qualquer status.

### Geral

- Tema claro, escuro ou automático.
- Atualização pausada em segundo plano para economizar bateria e dados.

## Tecnologias

| Área             | Bibliotecas                                                                                                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base             | Expo SDK 58, React Native 0.88, React 19, TypeScript 6, Expo Router (rotas por arquivo, abas nativas)                                                                                              |
| Dados            | TanStack Query 5, Zustand 5 (com `persist`), Axios, AsyncStorage, Zod (variáveis de ambiente)                                                                                                      |
| UI               | Design tokens próprios (`src/styles/tokens.ts`, `useTokens`), NativeWind 4 em telas antigas (componentes fora do núcleo do RN são registrados em `lib/nativewind.ts`), FlashList, react-native-svg |
| Recursos nativos | expo-notifications, expo-sharing, react-native-view-shot, expo-haptics, expo-secure-store, expo-apple-authentication, google-signin                                                                |
| Qualidade        | ESLint 9, Prettier, Jest (testes das funções puras)                                                                                                                                                |

## Como rodar

**Pré-requisitos:** Node 20+, Xcode (iOS) ou Android Studio (Android). O app usa **dev client** e não roda no Expo Go, porque tem módulos nativos.

```bash
npm install
cp .env.example .env      # preencha as variáveis abaixo
npm run ios               # ou: npm run android
```

| Variável                            | Uso                                                           |
| ----------------------------------- | ------------------------------------------------------------- |
| `EXPO_PUBLIC_FANTASY_API_URL`       | API do Fantasy BR (login, sessão, mercado, time e ligas)      |
| `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`  | Opcional: client ID iOS do Google                             |
| `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`  | Opcional: client ID web do Google (gera o idToken no Android) |
| `EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME` | Opcional: liga o plugin do Google no build (`app.config.js`)  |

Sem os IDs do Google, o botão do Google não aparece. O botão da Apple só aparece no iOS.

As variáveis são validadas na inicialização (`src/lib/env.ts`). Se faltar alguma, o app não abre.

## Scripts

| Comando                           | O que faz                                                        |
| --------------------------------- | ---------------------------------------------------------------- |
| `npm start`                       | Metro com cache limpo                                            |
| `npm run ios` / `npm run android` | Build e execução no simulador ou aparelho                        |
| `npm run check`                   | **Typecheck + lint + testes unitários** (rode antes de abrir PR) |
| `npm run typecheck`               | `tsc --noEmit`                                                   |
| `npm run lint`                    | ESLint                                                           |
| `npm run test:unit`               | Testes das funções puras em `src/**/__tests__`                   |
| `npm run rebuild`                 | `expo prebuild --clean` (depois de adicionar módulo nativo)      |
| `npm run build:prod:all`          | Build de produção (EAS)                                          |
| `npm run update:prod "mensagem"`  | Update OTA (só para mudanças em JS)                              |

> **Módulo nativo novo exige build novo.** Um update OTA não leva bibliotecas nativas. A versão 0.7 adicionou `expo-notifications`, `expo-sharing` e `react-native-view-shot`.

## Estrutura

```text
src/
  app/               Rotas (Expo Router): (tabs)/ com index (Início), team (+ market), rodada, leagues, profile
  features/<nome>/   Features (auth, game, team, leagues, home, profile, onboarding), cada uma com index.ts como API pública
  components/
    ui/              Primitivos: AppText, Card, Chip, Badge, StateView, AppAlert...
    structure/       Layout: ScreenHeader, BottomSheet, LoadingScreen...
    contexts/<área>/ Componentes de cada área (home, team, market, leagues, matches)
  hooks/             Hooks de tela e de domínio (useMarketStatus, usePlayerInsights...)
  queries/           Hooks do React Query, um arquivo por recurso da API
  utils/             Regras puras e testadas (insights, partials, rivals, fixtures...)
  store/             Zustand: escalação em edição, aba da rodada, preferências
  lib/               Cliente HTTP (http/), lembretes, env, NativeWind
  models/            Modelos usados pelas telas (convertidos dos DTOs da API em src/features)
  constants/, styles/, contexts/
  types/             Declarações de tipos (png, svg, webp, NativeWind)
assets/              Imagens e fontes (@/assets/...; também usadas pelo app.json)
patches/             Correções de bibliotecas aplicadas pelo patch-package
plugins/             Config plugins do Expo
docs/                Regras do app e plano de melhorias
```

## Documentação

- [Funcionalidades e regras](docs/funcionalidades-e-regras.md): regras de negócio e técnicas.
- [Plano de melhorias](docs/plano-melhorias.md): o que foi e o que não foi implementado.
- [CLAUDE.md](CLAUDE.md): contexto para agentes de IA.

## Problemas comuns

| Sintoma                                     | Solução                                                                    |
| ------------------------------------------- | -------------------------------------------------------------------------- |
| App fecha ao abrir com "[env] Variáveis..." | Preencha o `.env` (veja `.env.example`)                                    |
| Erro de módulo nativo após `npm install`    | `npm run rebuild` e rode de novo                                           |
| Deslogado com frequência                    | Confira o refresh em `src/lib/http/fantasyApi.ts` (`/v1/app/auth/refresh`) |
| `npm test` falha em `expo-modules-core`     | Problema conhecido do preset `jest-expo`; use `npm run test:unit`          |
| Metro com comportamento estranho            | `npm start` (já limpa o cache)                                             |

---

Projeto privado. Autor: [Clizio Guedes](https://github.com/clizioguedes).
