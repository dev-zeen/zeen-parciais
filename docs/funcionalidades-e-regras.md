# Funcionalidades e regras do app

Referência das regras de negócio do Fantasy BR. Quando uma regra muda no código, este
documento deve mudar junto. Status do plano de melhorias: [plano-melhorias.md](plano-melhorias.md).

## Domínio (Fantasy BR)

### Status do mercado — `src/constants/Market.ts`

| Código | Nome | Efeito no app |
| --- | --- | --- |
| 1 | Aberto | Escalação editável; mercado compra e vende; lembretes agendados |
| 2 | Fechado | Rodada em andamento: parciais ao vivo, escalação só leitura |
| 3 | Em atualização | Tratado como fechado |
| 4 | Em manutenção | Telas protegidas mostram `MaintenanceMarket`; nenhuma consulta autenticada |
| 6 | Fim de temporada | Vem com `game_over: true` e `rodada_atual` = última rodada. Aviso "Temporada encerrada" no card de status e na aba Time; telas mostram o resultado final (como entre rodadas), sem polling de parciais; a Início mostra o aviso de temporada encerrada |

- `isSeasonOver` = status 6 **ou** `game_over` (`src/utils/market.ts`). Nesse estado não há parciais (o `GET /v1/partials` responde 204) e o status é buscado a cada 10 min.
- `isMarketClose` = status ≠ 1 **e** temporada não encerrada (rodada em andamento).
- Com a temporada encerrada, a "última rodada" é a própria `rodada_atual` (não `rodada_atual − 1`).
- `allowRequest` = autenticado **e** status ≠ 4. Toda consulta autenticada depende dele.
- `bola_rolando` controla o selo de "ao vivo" na barra de abas.

### Status do jogador — `src/constants/StatusPlayer.ts`

`7` Provável · `2` Dúvida · `3` Suspenso · `5` Contundido · `6` Nulo. Qualquer status diferente de 7 é tratado como "pode não jogar" nos alertas e insights.

### Pontuação

- **Parcial do time** = soma da pontuação de quem entrou em campo, com o **capitão em dobro** (×2, `CAPTAIN_MULTIPLIER` em `src/utils/scoring.ts`). Ver `src/utils/partials.ts`.
- **Ligas `sem_capitao`** não somam o bônus do capitão.
- **Vice-capitão**: escolhido na ficha do jogador (botão Vice, selo "V" no campinho). Se o capitão não entra em campo, o **vice herda a braçadeira** e o ×2; se o vice também não joga, ninguém dobra. O app resolve em `onGetEffectiveCaptain` (`src/utils/partials.ts`). Sem vice escolhido, o app envia o titular mais caro que não é técnico nem capitão.
- **Valor de cada scout** em `src/constants/Scouts.ts` (temporada 2026). Os valores 2026 corrigidos foram FF +0,8, DE +1,3 e DS +1,5, e entraram GC −3, PP −4 e DP +7. A parcial vem pronta da API; a tabela só serve para exibição.
- **Tela "Como funciona a pontuação"** (`src/app/pontuacao.tsx`, `src/components/contexts/scoring/`, `src/utils/scoring.ts`): replay animado de lances, demonstração do capitão ×2, tabela de scouts e regras do time. Abre pela aba Rodada (aba Jogadores, acima da lista) e pelo Perfil. Respeita "reduzir movimento" do sistema.
- **Substituições automáticas** vêm da API: o reserva que entrou ocupa o lugar do titular nas parciais.

### Escalação — `src/utils/team.ts`, `src/store/useTeamLineupStore.ts`

- **Formações:** 3-4-3, 3-5-2, 4-3-3, 4-4-2, 4-5-1, 5-3-2, 5-4-1. Trocar de formação pede para vender o excedente de cada posição. Com a escalação travada (mercado fechado ou temporada encerrada), a aba Time mostra só a formação em uso.
- **Saldo** = patrimônio − valor da escalação. O mercado bloqueia a compra sem saldo ou sem vaga.
- **Reserva** precisa custar **menos que o titular mais barato** da posição.
- A escalação editada fica no store até salvar. A aba Time mostra o badge "1" quando a escalação na tela é diferente da salva.
- **Salvar** envia `atletas`, `reservas` (por posição), `esquema`, `capitao` e, se houver, `reserva_luxo_id` (`SAVE_TEAM`).
- **Reservas:** 1 por posição, sem técnico, cada um custando no máximo o titular mais barato da posição, fora do custo do time. A substituição automática é feita pela API ao processar a rodada.
- **Reserva de luxo** (`reserva_luxo_id` no store, `luxuryReserveId` na API): um dos reservas, escolhido na ficha do jogador com o mercado aberto. Se um titular da posição não joga, entra como reserva comum; se todos jogam, entra no lugar do que pontuou menos, desde que tenha pontuado mais, e nunca no lugar do dono da braçadeira. A API calcula a troca nas parciais e no processamento; o app só mostra. Vender o reserva desfaz a escolha.

### Mercado — `src/components/contexts/market/MarketFilters/filters.helper.ts`

- **Padrão:** só prováveis, ordenados do mais caro ao mais barato.
- **Filtros:** status, clube, preço máximo, "cabe no saldo", média mínima e busca por nome (sem acento).
- **Ordenações:** maior preço, menor preço, maior média e menor mínimo para valorizar.
- **Toque duplo** no mesmo jogador em menos de 600 ms é ignorado.

### Insights — `src/utils/insights.ts`

- **Projeção** = média geral do jogador (a média por mando ainda não existe na API).
- **Mínimo para valorizar** vem do `GET /v1/market` (`minimumToAppreciate`).
- **"Valorizam X/Y"** = titulares cuja projeção cobre o mínimo para valorizar.
- **Capitão sugerido** = titular provável, com jogo na rodada e maior projeção.
- **% de escalação** = `selections / lineups` do `GET /v1/market`.

### Ligas

| Modalidade | Classificação | Arquivo |
| --- | --- | --- |
| Clássica | Soma dos pontos das rodadas processadas | `src/features/leagues` (aba Classificação) |
| Pontos corridos | Turno único ou turno e returno, escolhido ao começar, sem passar da última rodada da temporada; 3 pontos a vitória, 1 o empate. Critérios: pontos, vitórias, pontos feitos, saldo | `src/features/leagues` (abas Classificação e Confrontos) |
| Liga encerrada | Pontos corridos e mata-mata encerram quando a última rodada da liga consolida; a clássica, com a temporada. A tela da liga mostra o campeão e o pódio, e a lista marca Encerrada ou Campeão | `LeagueFinishedCard` |
| Mata-mata | Chaveamento sorteado ao começar, completado com folgas até a potência de 2. Cada fase vale uma rodada; avança quem pontua mais e, no empate, o melhor cabeça de chave. Só começa se todas as fases couberem na temporada (aviso no cartão de início) | `src/features/leagues` (aba Chaveamento) |

- **Sem ligas abertas:** o app mostra só as ligas de que o usuário participa. Não há busca de ligas nem pedido de entrada; só se entra por convite do presidente.
- **E-mail confirmado:** criar liga e aceitar convite exigem o e-mail confirmado (`EmailVerificationCard`, código de 6 dígitos por e-mail). Enquanto falta confirmar, a aba Perfil mostra um ponto e a tela abre com o aviso; os dois usam `useAccountPendings`.
- **Diferenciais** contra um rival (`src/utils/rivals.ts`): os jogadores em comum se anulam; a diferença vem dos exclusivos e dos capitães.

### Destaques da rodada

- **Mais escalados, capitães e reservas** vêm do `GET /v1/market`: cada atleta traz `selections`, `captainSelections` e `reserveSelections` das escalações salvas na rodada, e o quadro traz o total `lineups`. A Início mostra os 5 primeiros; o mercado usa o mapa completo.
- **Mínimo para valorizar** também vem do `/v1/market` (`minimumToAppreciate`). As médias em casa e fora ainda não existem, então o Raio-X usa a média geral.

### Classificação — `src/utils/standings.ts`, `src/hooks/useStandingZones.ts`

- **Tabela:** somada a partir dos placares das partidas. Com a rodada em andamento, os jogos com placar entram na soma e a tabela é reordenada (pontos, vitórias, saldo, gols pró; a posição de antes da rodada desempata).
- **Zonas e legenda:** vêm de `GET /v1/standings/zones` (regras da classificação da Sportmonks para a temporada vinculada). Nada de faixas fixas no app. Sem vínculo ou sem regras, a tabela aparece sem cores.
- **Troca de campeonato:** a consulta das zonas usa o campeonato e o ano da temporada ativa como chave, então muda sozinha quando o admin troca o campeonato.
- **Nome do campeonato:** sempre o da temporada ativa (`marketStatus.campeonato`), nunca um nome fixo.

### Escudos — `src/constants/ClubShields.ts`

Todos os escudos vêm da API (`getClubShield(url)`, com cache e prefetch). O app não guarda escudos locais.

### Calendário — `src/utils/fixtures.ts`

Dificuldade pela posição atual do adversário: 1º–5º = 4 (difícil), 6º–10º = 3, 11º–15º = 2, 16º–20º = 1 (fácil). Clubes ordenados pela média da dificuldade nas próximas 5 rodadas.

## Funcionalidades por aba

| Aba | O que tem |
| --- | --- |
| **Início** | Saudação com o time e painel da rodada (campeonato, rodada N de M), que muda com o status do mercado e o status real das partidas (`useRoundPhase`): **mercado aberto** (patrimônio e variação, preço do time, saldo, escalados x/12, última rodada, campeonato, ranking; escalação com vagas por posição, capitão e reserva de luxo; alertas e capitão); **mercado fechado sem jogo iniciado** (patrimônio, escalação confirmada, contagem para o 1º jogo); **jogos em andamento ou entre jogos** (parcial, quem jogou/em campo/a jogar, patrimônio projetado = antes da rodada + valorização parcial, campeonato com parcial, hora da última atualização, atletas ordenados pela pontuação; barra de atualização só com partida em andamento); **todos os jogos encerrados ou mercado em atualização** (pontuação parcial final, comparação com a rodada anterior, aviso de que só vale após a consolidação). Fora do mercado aberto, o card **Mercado fechado** aparece sempre, com o andamento das partidas da rodada; quem não escalou (ex.: cadastro com a rodada em andamento) vê também o aviso "Você não escalou nesta rodada", e o painel mostra patrimônio, temporada e ranking no lugar das parciais. Ligas: liga em destaque com posição e distância para os vizinhos (clássicas); durante a rodada a classificação é a da última rodada consolidada; convites, capitão, alertas (fechamento em menos de 24h, sem capitão, titular sem jogo, jogador com problema) e destaques da rodada; com a **temporada encerrada**, troca os cards da rodada pelo resumo da temporada (`GET /v1/app/season/summary`: pontos, posição, melhor rodada, patrimônio e resultado nas ligas) |
| **Time** | Campinho editável (com o mercado fechado, mostra a pontuação e a valorização parcial de quem já jogou), formação, banco, Raio-X (projeção, mando, valorização, capitão sugerido, jogadores em risco com "Trocar"), salvar e compartilhar a escalação |
| **Mercado** (modal da aba Time) | Filtros, ordenação, mínimo para valorizar, % de escalação, comparar 2 jogadores (segurar o card) |
| **Rodada** | Jogadores pontuados (ao vivo ou da última rodada) com a valorização de cada um (parcial com o mercado fechado; pede login), partidas e calendário de dificuldade. O card de status do mercado some enquanto a faixa ao vivo da barra de abas aparece (`useRoundLive`) |
| **Ligas** | Só as ligas do usuário: clássica, pontos corridos e mata-mata; criação, convites, presidência; tela do adversário com temporada e diferenciais |
| **Perfil** | Conta (com a confirmação de e-mail), estatísticas do time, histórico por rodada, ranking, atalho para a pontuação, rever o tutorial, tema e lembrete de fechamento |

## Regras técnicas

### Dados e atualização

- **React Query** é a única fonte de dados remotos. Os padrões globais estão em `src/app/_providers.tsx`: `retry: 1`, sem refetch ao montar, refetch ao reconectar.
- **Polling:** ciclo de 30 s para parciais, partidas da rodada (e a tabela, que usa os placares ao vivo) e status do mercado. Cada busca de parciais também busca as partidas. Com o mercado aberto, o status é buscado no horário de fechamento e a cada 5 s depois dele até a API virar. A barra de progresso no card de status mostra o ciclo (mercado aberto, ou fechado com bola rolando). Atualização automática não mostra o spinner do puxar para atualizar (`usePullToRefresh`). Tudo pausa em segundo plano (`focusManager` + `AppState`) e atualiza ao voltar ao app.
- **Última parcial** fica gravada em `@current_stats` para abrir o app com dados (gravada no `queryFn`, uma vez por resposta).

### Autenticação — `src/features/auth`, `src/lib/http`

- **Login próprio** na API do Fantasy BR (`/v1/app/auth`): e-mail e senha, Apple (iOS) ou Google. Se a conta tem 2FA, o login pede o código de 6 dígitos (`/login/code`).
- **Cadastro:** e-mail, nome, nome do time no Fantasy, nascimento (18+), time do coração (lista da API em `GET /v1/clubs/favorites`: primeiro os clubes da Série A da temporada, depois os outros clubes brasileiros, com busca sem acento) e aceite dos termos; CPF, celular, estado e cidade (listas do IBGE em `src/features/auth/data/brazil.json`) são opcionais. O time é criado junto com a conta quando há temporada ativa, e o @apelido é sugerido a partir do nome do time. Não há senha no cadastro: a senha inicial é a data de nascimento só com números (DDMMAAAA) e o primeiro acesso exige criar uma senha nova. No Apple ou Google sem conta, o app abre o cadastro já preenchido com o que o provedor mandou; ao concluir, volta para o login. O nome e o e-mail da Apple (que só vêm na primeira autorização) ficam guardados no SecureStore até o cadastro terminar.
- **Telas de entrada:** ficam na rota `/auth`, fora das abas. As abas que exigem login redirecionam para lá (`SignInRequired`).
- **Tokens:** `accessToken` (1h) e `refreshToken` (30 dias) no SecureStore (`localStorage` no web).
- **Erro 401:** um único refresh (`/v1/app/auth/refresh`) é compartilhado pelas requisições pendentes, e cada uma é repetida **uma vez**. Refresh recusado encerra a sessão; erro de rede e 5xx não.
- **Sessão nova a cada refresh:** o token antigo não vale mais. Reusar um token já trocado derruba todas as sessões daquela família.
- **Excluir conta** (Perfil → Excluir conta, com a senha): a API anonimiza o usuário, apaga os vínculos com Google e Apple e encerra as sessões; o time vira "Time removido" para não mexer nas classificações das ligas. A política de privacidade (site devzeen.io, rota `/zeen-parciais-privacy-policy`) descreve esse fluxo: mudou o que o app coleta ou com quem compartilha, atualize a política junto.
- **Login social:** IDs e chaves em `docs/login-social.md`.

### Tutorial do primeiro acesso — `src/features/onboarding`

- **Quando abre:** uma vez por conta, logo depois da splash, quando o usuário está logado (`AppTour` no `src/app/_layout.tsx`). As contas que já viram ficam em `@onboarding-tour` (AsyncStorage).
- **Roteiro** (`steps.ts`): Início → Time → Mercado → Rodada (Jogadores, Tabela, Calendário) → Ligas → Perfil. Cada passo navega até a tela e mostra um cartão com Voltar, Próximo e Pular.
- **Aba da Rodada:** fica em `src/store/useRoundTabStore.ts` para o tutorial poder trocá-la.
- **Rever:** Perfil → "Rever o tutorial".
- **Ao criar ou renomear uma aba**, atualize o roteiro.

### Notificações — `src/hooks/useMarketCloseReminders.ts`

Lembretes locais 24h, 2h e 30min antes do fechamento (ids `market-close-{rodada}-{offset}`). São reagendados quando o prazo ou o time salvo mudam, cancelados com o mercado fechado e controlados pelo toggle no Perfil. A permissão é pedida na primeira abertura.

### Compartilhamento — `src/hooks/useShareImage.ts`

- **Como funciona:** o card da imagem é montado fora da tela só no toque, capturado com `react-native-view-shot` e enviado ao `expo-sharing`.
- **Liga:** os escudos são pré-carregados antes da captura (até 2,5 s). A imagem leva todos os times da lista, com limite de 100 por memória.
- **Escalação:** usa a escalação da tela, mesmo antes de salvar.
