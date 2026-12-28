# Design system do Fantasy BR (app)

Fonte única: `src/styles/tokens.ts` (cores, tipografia, espaçamento, raio). Componentes leem por `useTokens()`.
O contraste de todos os pares é conferido por `node scripts/check-contrast.mjs` (WCAG 2.2: 4.5:1 texto, 3:1 contornos e gráficos).

## Princípios

1. **Laranja identifica a marca.** Ação principal, aba ativa, capitão e a rodada atual. Não domina todos os componentes e não diz se algo é bom ou ruim.
2. **Cores semânticas comunicam informação.** Verde = positivo (valorização, pontos), coral = negativo, azul = informação (e o mata-mata), âmbar = atenção, roxo = indicador secundário (reserva de luxo), cinza azulado = neutro/indisponível. Sempre com texto, sinal (+/−) ou ícone junto.
3. **Satoshi Regular domina a interface.** Peso visual vem de tamanho, hierarquia e espaço, não de negrito.

## Paleta base

| Papel     | Hex       | Uso                                             |
| --------- | --------- | ----------------------------------------------- |
| Primary   | `#FF8A00` | Identidade, ação principal, destaque da rodada  |
| Success   | `#36CFA0` | Valorização e resultado positivo                |
| Info      | `#55A7F7` | Informação e dado complementar                  |
| Secondary | `#A78BFA` | Indicador e destaque secundário                 |
| Accent    | `#F5BFCB` | Elemento complementar (nunca texto sobre claro) |
| Neutral   | `#8B95A7` | Dado neutro e estado indisponível               |
| Danger    | `#EF5D5D` | Resultado negativo, erro, ação destrutiva       |
| Warning   | `#F5B83D` | Atenção (dúvida, mercado fechando)              |

## Tokens semânticos

Cada família (`primary`, `secondary`, `accent`, `success`, `danger`, `info`, `warning`) tem quatro papéis:

| Token             | Para quê                                                                         |
| ----------------- | -------------------------------------------------------------------------------- |
| `<cor>`           | Preenchimento e marca gráfica (botão, barra, ponto)                              |
| `<cor>Foreground` | Texto e ícone sobre `<cor>` (sempre escuro: as cores da marca são claras)        |
| `<cor>Subtle`     | Fundo suave (badge, chip selecionado, faixa de aviso)                            |
| `<cor>Text`       | A cor em versão legível como texto sobre `background`, `surface` e `<cor>Subtle` |

Estrutura: `background` (tela), `surface` (card), `surfaceSecondary` (área rebaixada, campo, chip), `surfaceElevated` (sheet, modal, toast), `border`, `borderStrong` (contorno de campo e controle, 3:1).
Texto: `textPrimary`, `textSecondary` (descrição, rótulo), `textMuted` (metadado). Desabilitado: `disabled` + `disabledForeground`.
Gráficos: `chartPrimary` (série principal/rodada atual), `chartPositive`, `chartNegative`, `chartInfo`, `chartSecondary`, `chartNeutral`, `chartGrid`. No tema claro são um tom mais fortes que a paleta base para passar 3:1 sobre o card branco. Para área e transparência use `withAlpha(cor, opacidade)`.

Regras:

- Não use `primary`/`success`/`info` claros como texto: use o `<cor>Text`.
- Badge = `<cor>Subtle` + `<cor>Text`. No máximo dois tons de badge por card.
- Chip selecionado = `primarySubtle` + `primaryText` com contorno (não depende só da cor).
- Abas dentro da tela usam sempre `SegmentedControl`: trilho translúcido, segmento ativo mais claro que o trilho nos dois temas, deslizando com vibração leve, e `primaryText` no texto ativo.
- Campinho e selos sobre foto usam `field` e as cores do tema claro nos dois temas.

## Tipografia

Satoshi estática (`assets/fonts/Satoshi-{Regular,Medium,Bold}.ttf`), gerada da Satoshi Variable original da ITF/Fontshare nos pesos 400, 500 e 700.
A fonte variável não é usada: o padrão dela é o peso 900 e no aparelho o `fontWeight` não troca o peso, o que deixava tudo em Black.

| Peso        | `AppText weight`   | Uso                                                                      |
| ----------- | ------------------ | ------------------------------------------------------------------------ |
| Regular 400 | `regular` (padrão) | Texto, descrição, conteúdo                                               |
| Medium 500  | `medium`           | Rótulo, título de card/seção, botão, valor em lista                      |
| Bold 700    | `bold`             | Título de tela (`heading`/`display`), pontuação e patrimônio em destaque |

- Não existe peso acima de 700. `fontFor()` converte 600 em Medium e 800/900 em Bold.
- Nunca passe `fontWeight` junto da família: o Android aplica negrito sintético. O `Themed` remove e o Tailwind tem `corePlugins.fontWeight: false`.
- Números que mudam (parciais, preço) usam `fontVariant: ['tabular-nums']` (a Satoshi tem `tnum`).
- Escala: caption 11/14, label 12/16, body 14/20, title 16/22, heading 20/26, display 28/34.

## Ícones

Use `<AppIcon name size color filled />` (`src/components/ui/AppIcon.tsx`). O nome pode ser um ícone próprio (`src/components/ui/gameIcons.ts`) ou do Feather; os dois têm grade 24 e traço 2.

- **Um desenho, um significado.** Ligas são pessoas: `league`, `league-create`, `league-invite`, `my-leagues`, `ranking` (clássica), `versus` (pontos corridos), `bracket` (mata-mata), `president`. O jogo são objetos: `jersey` (time), `pitch` (escalação), `player-card` (mercado), `scoreboard` (pontuação), `captain`, `value-up`/`value-down`, `round-live` (parciais), `luxury-bench` (reserva de luxo).
- `award` (medalha) fica só para campeão e campeonato; `repeat`, só para trocar jogador; o envelope, só para convites recebidos e e-mail.
- Contorno = inativo ou neutro; `filled` = ativo ou em destaque. Tamanho mínimo dos próprios: 18 (setas de valorização e selos podem usar 14 a 16).
- As abas Time e Ligas usam PNG em `assets/images/tabs/` (contorno e cheio, @1x a @3x), tingido pelo sistema.

## Raio

O raio geral do app é **8px**: `radius.sm`, `radius.md` e `radius.lg` valem 8 (use `radius.md` em código novo; `rounded-lg` nas telas em NativeWind). Vale para card, botão, campo, segmento, sheet, modal e toast.

- `radius.full` só para o que é redondo por natureza: avatar, ponto, selo, chip, badge e botão só de ícone.
- Trilhas, barras de gráfico e etiquetas pequenas (até 4px de raio) seguem a própria altura.

## Telas largas e orientação

No iOS o app gira em iPhone e iPad (`infoPlist` do `app.json`); o Android continua só na vertical. O layout depende da **largura disponível**, nunca do modelo do aparelho.

- `useResponsive()`: `isWide` (largura útil a partir de `breakpoints.wide`, 700) e `isShort` (altura abaixo de `breakpoints.short`, 500: iPhone deitado). Não use `Dimensions.get`.
- `contentWidth` (`src/styles/tokens.ts`): largura máxima do conteúdo, no `contentContainerStyle`. `form` para formulários, `reading` para listas e textos, `wide` para telas em duas colunas.
- `<Columns aside={...}>`: duas colunas na tela larga, empilhadas na estreita, com a mesma árvore (girar não perde estado). Em listas virtualizadas, use `chunkRows` com `<CardRow>`.
- Dimensão que depende da coluna (campo, gráfico) vem do `onLayout`, não da janela.
- Coluna usa `width: '50%'` com `flexShrink: 1`, não `flex: 1`: ao girar, o Yoga reaproveita o tamanho antigo e corta o conteúdo.
- Todo `<Modal>` recebe `supportedOrientations={MODAL_ORIENTATIONS}`; sem isso o iOS o prende na vertical.
- Todo scroll dentro das abas termina com o `contentBottom` de `useTabBarSpacing()`; com o iPhone deitado, a barra cobre boa parte da tela.
- As laterais seguras e a folga dos botões de janela do iPadOS já vêm do `SafeAreaViewContainer`.

## Pendências conhecidas

- O logo da tela de login (`src/components/structure/Logo.tsx`) ainda usa o símbolo antigo de três cápsulas; ícone, splash e banner já usam o F com BR em `#FF8A00`.
- `src/styles/theme/index.ts` é código morto com cores antigas (nenhum import).
