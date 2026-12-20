import { describe, expect, it } from '@jest/globals';

import { citiesOf, isCityOf, isState, STATE_OPTIONS } from '../brazil';

describe('brazil', () => {
  it('lists the 27 states', () => {
    expect(STATE_OPTIONS).toHaveLength(27);
    expect(STATE_OPTIONS).toContainEqual({ value: 'CE', label: 'Ceará (CE)' });
  });

  it('lists the cities of a state', () => {
    expect(citiesOf('CE').map((city) => city.value)).toContain('Fortaleza');
    expect(citiesOf('DF')).toEqual([{ value: 'Brasília', label: 'Brasília' }]);
    expect(isState('CE')).toBe(true);
    expect(isState('XX')).toBe(false);
    expect(isCityOf('CE', 'Fortaleza')).toBe(true);
    expect(isCityOf('SP', 'Fortaleza')).toBe(false);
  });
});
