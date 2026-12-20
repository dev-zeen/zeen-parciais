import { describe, expect, it } from '@jest/globals';

import { isValidCpf, isValidEmail, maskCpf, maskPhone } from '../masks';

describe('masks', () => {
  it('formats a CPF while typing', () => {
    expect(maskCpf('529')).toBe('529');
    expect(maskCpf('5299822')).toBe('529.982.2');
    expect(maskCpf('52998224725')).toBe('529.982.247-25');
  });

  it('checks CPF digits', () => {
    expect(isValidCpf('529.982.247-25')).toBe(true);
    expect(isValidCpf('529.982.247-24')).toBe(false);
    expect(isValidCpf('111.111.111-11')).toBe(false);
  });

  it('formats mobile and landline numbers', () => {
    expect(maskPhone('85')).toBe('(85');
    expect(maskPhone('8532221')).toBe('(85) 3222-1');
    expect(maskPhone('85999998888')).toBe('(85) 99999-8888');
  });

  it('accepts only complete emails', () => {
    expect(isValidEmail('ana@zeen.com.br')).toBe(true);
    expect(isValidEmail('ana@zeen')).toBe(false);
  });
});
