import { breakpoints } from '@/styles/tokens';

export type ResponsiveLayout = {
  /** Cabem duas colunas: iPad, celular deitado ou janela larga */
  isWide: boolean;
  /** Pouca altura (celular deitado): o topo fixo precisa ser compacto */
  isShort: boolean;
};

/** Layout pelo espaço disponível, nunca pelo modelo do aparelho (vale para Split View). */
export function responsiveLayout(width: number, height: number): ResponsiveLayout {
  return { isWide: width >= breakpoints.wide, isShort: height < breakpoints.short };
}

/** Agrupa os itens em linhas de `columns`, para listas virtualizadas em duas colunas. */
export function chunkRows<T>(items: T[], columns: number): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += columns) {
    rows.push(items.slice(index, index + columns));
  }
  return rows;
}
