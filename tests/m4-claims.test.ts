import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claimsOf } from '../projects/m4-backend-lovable-propio/m4.files/codigo/claims.ts';

test('sin verificar, el correo no va en los claims', () => {
  for (const emailVerified of [false, undefined]) {
    assert.deepEqual(claimsOf({ id: 'u1', email: 'usuario@example.com', emailVerified }), { sub: 'u1', role: 'authenticated' });
  }
});

test('verificado, el correo sí va', () => {
  assert.deepEqual(claimsOf({ id: 'u1', email: 'usuario@example.com', emailVerified: true }), { sub: 'u1', email: 'usuario@example.com', role: 'authenticated' });
});
