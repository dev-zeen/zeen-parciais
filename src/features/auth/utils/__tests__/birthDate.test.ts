import { describe, expect, it } from '@jest/globals';

import { maskBirthDate, toIsoBirthDate } from '../birthDate';

describe('birthDate', () => {
  it('masks digits as DD/MM/AAAA', () => {
    expect(maskBirthDate('2')).toBe('2');
    expect(maskBirthDate('2005')).toBe('20/05');
    expect(maskBirthDate('20051990')).toBe('20/05/1990');
    expect(maskBirthDate('20/05/19901')).toBe('20/05/1990');
  });

  it('converts only real dates', () => {
    expect(toIsoBirthDate('20/05/1990')).toBe('1990-05-20');
    expect(toIsoBirthDate('31/02/1990')).toBeNull();
    expect(toIsoBirthDate('20/05/90')).toBeNull();
  });
});
