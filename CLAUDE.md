# Fantasy BR — contexto para agentes

App Expo/React Native do Fantasy BR (DevZeen): parciais ao vivo, escalação, mercado e ligas.
Branch `feat/fantasy`: todos os dados vêm da API do Fantasy BR (`/v1/app`, `/v1/`); não há mais dependência do Cartola.
Expo SDK 58 · RN 0.88 · React 19 · TS 6 · Expo Router · TanStack Query 5 · Zustand 5 · NativeWind 4 (Tailwind 3.4, `global.css`).

- **Idioma:** responda, comente o código e escreva textos de UI em **português do Brasil**.
- **Regras de negócio** (pontuação, capitão, reservas, ligas, polling, auth): leia
  `docs/funcionalidades-e-regras.md` **antes** de mexer em cálculo, autenticação ou dados. Não as deduza do código.
- **Status do roadmap:** `docs/plano-melhorias.md`.
- **Login social (Google/Apple):** IDs e variáveis em `docs/login-social.md`.

## Comandos

- `npm run check`: typecheck + lint + testes unitários. **Precisa passar antes de concluir qualquer tarefa.**
- `npm run test:unit`: testes de `src/**/__tests__` (Node, sem o preset).
- **Não use** `npm test` / `jest-expo`: o preset está quebrado (`expo-modules-core` aninhado em `expo/`).
- **Nada roda no aparelho daqui.** Diga ao usuário o que validar manualmente.

## Onde fica cada coisa

| Precisa de | Vá em |
| --- | --- |
| Tela / rota | `src/app/(tabs)/<aba>/` (index=Início, team (+market), rodada, leagues, profile) |
| Chamada de API | `api/` da feature (`gameApi`, `authApi`...) com `fantasyApi`; hooks antigos em `src/queries/<recurso>.query.ts` |
| Regra pura / cálculo | `src/utils/*.ts`, testado em `src/utils/__tests__` |
| Estado de tela compartilhado | `src/store/` (Zustand; preferências com `persist`) |
| Componente de área | `src/components/contexts/<área>/` |
| Primitivo de UI | `src/components/ui/` (AppText, Card, Chip, Badge, StateView, AppAlert) |
| Feature nova (padrão) | `src/features/<nome>/` com `api/`, `components/`, `hooks/`, `utils/`, `types.ts` e `index.ts` |
| Login, cadastro, sessão | `src/features/auth` (`useAuth`, `AuthScreen`, `AuthProvider`) |
| Mercado, partidas, parciais, valorização | `src/features/game` (API `/v1`; converte para os modelos antigos em `utils/legacyModels.ts`) |
| Time, escalação, histórico por rodada | `src/features/team` (`/v1/app/team`, `/v1/app/lineup`; `CreateTeamScreen` quando falta o time) |
| Ligas, presidente, convites | `src/features/leagues` (telas prontas usadas pelas rotas de `src/app/(tabs)/leagues`; não existem ligas abertas nem pedidos de entrada) |
| Início, Perfil | `src/features/home`, `src/features/profile` |
| Tutorial do primeiro acesso | `src/features/onboarding` (`AppTour`, roteiro em `steps.ts`) |
| Confirmação de e-mail | `EmailVerificationCard` em `src/features/auth` |
| Classificação e zonas | `src/utils/standings.ts` + `src/hooks/useStandingZones.ts` (`GET /v1/standings/zones`) |
| Escudos | `getClubShield(url)` em `src/constants/ClubShields.ts` (só a URL da API) |
| HTTP da API própria | `src/lib/http` (`fantasyApi`, refresh único e token no SecureStore) |
| Status do mercado / `allowRequest` | `src/hooks/useMarketStatus.ts` |

## Convenções do projeto

- **UI:**
  - **Design system:** leia `docs/design-system.md` antes de mexer em UI. Cores, espaçamento e raio vêm de `useTokens()` (`src/styles/tokens.ts`). Não fixe hex nem crie paletas.
  - **Cores:** laranja (`primary`) só identifica a marca (ação principal, aba ativa, capitão, rodada atual). Significado vem das semânticas: `success` positivo, `danger` negativo, `info` informação, `warning` atenção, `secondary` (roxo) indicador secundário como o reserva de luxo, `neutral` indisponível. Texto colorido usa sempre `<cor>Text`; sobre preenchimento, `<cor>Foreground`; fundo suave, `<cor>Subtle`. Gráficos usam `chart*`. Rode `node scripts/check-contrast.mjs` ao mudar a paleta.
  - Texto com `<AppText variant weight color>`; alertas com `appAlert()`, nunca `Alert` nativo.
  - Telas antigas usam NativeWind e `Themed`; não migre telas fora do escopo.
  - **Pressable:** use sempre o de `@/components/ui/Pressable`. O NativeWind 4 descarta `style` em função (`({ pressed }) => ...`) no Pressable do React Native.
  - **Fonte:** Satoshi, a única do app, em arquivos estáticos (`assets/fonts/Satoshi-{Regular,Medium,Bold}.ttf`). Regular é o padrão; Medium para rótulos, títulos de card e botões; Bold só para títulos de tela (`heading`/`display`) e destaques pontuais (pontuação, patrimônio). Não existe peso acima de 700. O peso vem da família, não do `fontWeight`: use `weight` no `AppText` ou `fontFamilies`/`fontFor(peso)` de `src/styles/tokens.ts`, e nunca passe `fontWeight` junto (o Android engrossa de novo). Não use a fonte variável: o padrão dela é o peso 900 e no aparelho o `fontWeight` não troca o peso. O painel admin continua com Nunito.
  - **Escudos:** só da API, via `getClubShield(url)`. Não adicione escudos ao bundle.
  - **Campeonato:** nada fixo de um campeonato (nome, zonas, número de clubes). Tudo vem da temporada ativa na API.
  - **iPad e orientação:** o iOS gira em iPhone e iPad. Toda tela nova usa `useResponsive()`, `contentWidth` e `Columns` (seção "Telas largas e orientação" do design system).
  - **Tutorial:** ao criar, renomear ou reorganizar uma aba ou tela principal, atualize `src/features/onboarding/steps.ts`.
  - **Navegação:** o login fica em `/auth`, fora das abas. As pilhas usam `fullScreenGestureEnabled` (voltar arrastando de qualquer ponto); o mercado abre como sheet (`presentation: 'modal'`).
- **Dados:**
  - Só React Query para dados remotos; sem `useEffect` + `fetch`. Consultas autenticadas usam `enabled: allowRequest`.
  - `select` deve ser puro e estável (fora do componente). Efeito colateral vai no `queryFn`.
- **Lógica:** cálculo novo vai em `utils/` da feature como função pura, com teste. Componentes só montam a UI.
- **Features:** de fora, importe só pelo `index.ts` (`@/features/<nome>`); o ESLint barra imports internos. Código novo vai em `src/features`, e as telas antigas migram por fase.
- **Pastas:** todo o código fica em `src/` (o alias `@/` aponta para `src/`). As rotas do Expo Router ficam em `src/app/`. Na raiz ficam só `assets/` (`@/assets/...`, usado também pelo `app.json`), `patches/` (patch-package), `plugins/` (config plugins do Expo), `scripts/`, `docs/` e as configurações.
- **Listas:** FlatList/FlashList com `keyExtractor`, `renderItem` em `useCallback` e `extraData` quando o item depende de estado externo.
- **Bibliotecas:** não adicione dependência para problema simples. Módulo nativo novo exige build novo; avise o usuário.
- **Patches:** `patches/` é aplicado pelo `patch-package` no `postinstall`. O do `react-native-css-interop` evita o aviso de depreciação do `ImageBackground`; o `metro.config.js` redireciona esse import para o `react-native-web` na web. O do `expo-dev-launcher` remove `axisBehavior`, que só existe no SDK do iOS 27.1 e não compila no Xcode 27.0; apague esse patch quando o projeto usar um Xcode com o SDK 27.1. Ao atualizar uma dessas bibliotecas, confira se o patch ainda é necessário e gere de novo com `npx patch-package <biblioteca>`. Para conferir ou reaplicar, rode `npx patch-package`.
- **RN 0.88:** ref de View é `useRef<ComponentRef<typeof View>>`. `RefreshControl.onRefresh` não pode retornar Promise (`() => { refetch(); }`).
- **Hooks (lint):** não leia `ref.current` durante o render; use `useState(() => valor)` para objetos estáveis (`Animated.Value`). Não chame `setState` síncrono em effect; derive o valor.
- **Fins de linha:** sempre LF (`.gitattributes`). Um hook formata e passa o lint em cada arquivo editado; corrija os erros que ele apontar.

## Princípios (resumo do roteiro de review)

1. A solução mais simples que resolva corretamente. Menos código, menos estado, menos effects.
2. Não refatore fora do escopo, não troque código correto por preferência, não remova funcionalidade.
3. Não crie abstração, hook, context ou componente genérico sem uso real e repetido.
4. Memoize só com motivo (lista, prop de componente memoizado, cálculo caro).
5. Trate loading, erro e vazio; previna toque duplo; mantenha a área de toque com no mínimo `minTouch`.

O roteiro completo de **code review** (severidades e formato de resposta) está na skill
`code-review-rn` (`.claude/skills/code-review-rn/SKILL.md`). Use-a quando pedirem uma revisão.

## Segurança

- Nunca registre nem exiba tokens, cookies ou claims do usuário. `debugLog` existe só em dev.
- `.env`, `credentials.json` e `expo-play-submit.json` estão no `.gitignore`; não os leia nem os cite sem necessidade.
