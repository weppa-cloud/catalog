export type SessionUser = { id: string; email: string; emailVerified?: boolean };

/** Claims que ven las políticas RLS y las funciones. El correo solo viaja si la persona lo verificó: el registro no lo comprueba. */
export const claimsOf = (u: SessionUser) => ({ sub: u.id, ...(u.emailVerified === true ? { email: u.email } : {}), role: "authenticated" });
