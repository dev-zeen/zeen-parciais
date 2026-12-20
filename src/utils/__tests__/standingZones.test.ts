import { describe, expect, it } from '@jest/globals';

import { zoneLabel } from '@/utils/standingZones';

describe('zoneLabel', () => {
  it('translates known provider codes', () => {
    expect(zoneLabel('CHAMPIONSHIP_ROUND', 'Championship Round')).toBe('Fase do título');
    expect(zoneLabel('RELEGATION_ROUND', 'Relegation Round')).toBe('Fase do rebaixamento');
    expect(zoneLabel('COPA_LIBERTADORES', 'Copa Libertadores')).toBe('Libertadores');
    expect(zoneLabel('RELEGATION', 'Relegation')).toBe('Rebaixamento');
  });

  it('falls back to the provider name', () => {
    expect(zoneLabel('SOMETHING_NEW', 'Something New')).toBe('Something New');
  });
});
