const LABELS: [RegExp, string][] = [
  [/CHAMPIONSHIP_ROUND/, 'Fase do título'],
  [/RELEGATION_ROUND/, 'Fase do rebaixamento'],
  [/RELEGATION_PLAY_?OFF/, 'Playoff de rebaixamento'],
  [/PROMOTION_PLAY_?OFF/, 'Playoff de acesso'],
  [/RELEGATION/, 'Rebaixamento'],
  [/PROMOTION/, 'Acesso'],
  [/PRE_?LIBERTADORES|LIBERTADORES_QUALIF/, 'Pré-Libertadores'],
  [/LIBERTADORES/, 'Libertadores'],
  [/SUDAMERICANA/, 'Sul-Americana'],
  [/CHAMPIONS_LEAGUE_QUALIF/, 'Qualificação da Champions'],
  [/CHAMPIONS_LEAGUE/, 'Champions League'],
  [/EUROPA_LEAGUE/, 'Europa League'],
  [/CONFERENCE_LEAGUE/, 'Conference League'],
];

export function zoneLabel(code: string, fallback: string) {
  const upper = code.toUpperCase();
  return LABELS.find(([pattern]) => pattern.test(upper))?.[1] ?? fallback;
}
