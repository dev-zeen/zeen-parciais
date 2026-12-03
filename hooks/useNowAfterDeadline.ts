import { useEffect, useState } from 'react';

// Maior atraso aceito pelo setTimeout (~24,8 dias); acima disso, reagenda ao disparar.
const MAX_TIMEOUT = 2_147_483_647;

/**
 * Hora atual (ms) que só é atualizada quando o prazo (em segundos) chega,
 * para a tela reagir ao fechamento sem ficar renderizando a cada segundo.
 */
export function useNowAfterDeadline(timestampSeconds?: number) {
  const target = timestampSeconds ? timestampSeconds * 1000 : undefined;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (target === undefined || now >= target) return;

    // Atraso 0 quando o `now` guardado está velho e o prazo já passou.
    const delay = Math.min(Math.max(target - Date.now(), 0), MAX_TIMEOUT);
    const timer = setTimeout(() => setNow(Date.now()), delay);
    return () => clearTimeout(timer);
  }, [target, now]);

  return now;
}
