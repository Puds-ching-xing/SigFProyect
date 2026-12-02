import {createHash} from 'node:crypto';

export interface EditorAccount {
  usuario: string;
  rol: 'lector' | 'editor';
  sha256: string;
}

export function loadAccounts(value: string | undefined): EditorAccount[] {
  const accounts: unknown = JSON.parse(value || '[]');
  if (!Array.isArray(accounts)) throw Error('SIG_CUENTAS debe ser una lista');
  const names = new Set<string>();
  const hashes = new Set<string>();
  for (const account of accounts) {
    if (!account || typeof account.usuario !== 'string' || !account.usuario.trim() ||
        !['lector','editor'].includes(account.rol) || !/^[a-f0-9]{64}$/.test(account.sha256) ||
        names.has(account.usuario) || hashes.has(account.sha256)) throw Error('Cuenta SIG inválida o duplicada');
    names.add(account.usuario);
    hashes.add(account.sha256);
  }
  return accounts;
}

export function identify(accounts: EditorAccount[], token: string) {
  if (!token) return undefined;
  const hash = createHash('sha256').update(token).digest('hex');
  return accounts.find(account => account.sha256 === hash);
}
