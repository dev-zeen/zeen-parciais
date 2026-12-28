import { describe, expect, it } from '@jest/globals';

import { GoogleSignInError, googleSignInMessage } from '../googleSignInError';

describe('googleSignInError', () => {
  it('keeps the native code', () => {
    const error = new GoogleSignInError('10');
    expect(error).toBeInstanceOf(GoogleSignInError);
    expect(error.code).toBe('10');
  });

  it('explains the known failures', () => {
    expect(googleSignInMessage('7')).toContain('Sem conexão');
    expect(googleSignInMessage('10')).toContain('não está liberado para esta versão');
    expect(googleSignInMessage('PLAY_SERVICES_NOT_AVAILABLE')).toContain('Play Services');
  });

  it('shows the code of an unknown failure', () => {
    expect(googleSignInMessage('12500')).toContain('código 12500');
  });
});
