import { describe, expect, it } from '@jest/globals';

import type { AuthUser } from '../../types';
import { accountPendings } from '../accountPendings';

const user: AuthUser = {
  id: '1',
  email: 'ana@exemplo.com',
  fullName: 'Ana',
  handle: 'ana',
  role: 'USER',
  status: 'ACTIVE',
  emailVerified: true,
};

describe('accountPendings', () => {
  it('has nothing pending when signed out', () => {
    expect(accountPendings(null)).toEqual([]);
  });

  it('has nothing pending when the e-mail is verified', () => {
    expect(accountPendings(user)).toEqual([]);
  });

  it('reports the unverified e-mail', () => {
    expect(accountPendings({ ...user, emailVerified: false })).toEqual(['EMAIL_UNVERIFIED']);
  });
});
