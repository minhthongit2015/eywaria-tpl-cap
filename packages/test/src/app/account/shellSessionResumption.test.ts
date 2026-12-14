import { describe, expect, it } from 'vitest';
import { NoSecureStoreSuppliedError } from '../../../../app/src/account/NoSecureStoreSuppliedError';
import { secureStoreOfShell } from '../../../../app/src/account/secureStoreOfShell';
import { shellSessionResumption } from '../../../../app/src/account/shellSessionResumption';

/**
 * Session resumption in the Capacitor shell: the webview's own origins get the shell's secure store, a
 * browser tab gets nothing (it has the session cookie), and until the shell supplies the store the seam keeps
 * nothing and says so with a typed error - so no credential is issued that nobody could keep.
 */
describe('shellSessionResumption', () => {
  it('offers nothing to a page in a browser tab: the cookie flow applies there', () => {
    expect(shellSessionResumption('http://localhost:4390')).toBeUndefined();
    expect(shellSessionResumption('https://app.example.com')).toBeUndefined();
  });

  it("gives the shell's secure store to every origin of the Capacitor webview", () => {
    for (const origin of ['capacitor://localhost', 'https://localhost', 'http://localhost']) {
      expect(shellSessionResumption(origin)).toEqual({ store: secureStoreOfShell });
    }
  });
});

describe('secureStoreOfShell until the shell supplies one', () => {
  it('keeps nothing and says so with a typed error, in both directions', async () => {
    await expect(secureStoreOfShell.get('scope')).rejects.toBeInstanceOf(
      NoSecureStoreSuppliedError,
    );
    await expect(
      secureStoreOfShell.set('scope', { credential: 'rsm1.family.secret', deviceId: 'device' }),
    ).rejects.toMatchObject({ code: 'NO_SECURE_STORE_SUPPLIED' });
  });

  it('declares the install id methods too, so a store filled in has the place for them: nothing to read, nothing kept', async () => {
    await expect(secureStoreOfShell.readDeviceId?.('scope')).resolves.toBeUndefined();
    await expect(secureStoreOfShell.writeDeviceId?.('scope', 'install-id')).rejects.toMatchObject({
      code: 'NO_SECURE_STORE_SUPPLIED',
    });
  });

  it('has nothing to remove, and says nothing about it', async () => {
    await expect(secureStoreOfShell.remove('scope')).resolves.toBeUndefined();
  });
});
