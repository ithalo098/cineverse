import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

/** Política de senha: mín. 8 caracteres, ao menos 1 letra maiúscula, 1 minúscula e 1 número. */
export function validatePasswordPolicy(password: string): string | null {
  if (password.length < 8) return "A senha deve ter no mínimo 8 caracteres.";
  if (!/[a-z]/.test(password)) return "A senha deve conter ao menos uma letra minúscula.";
  if (!/[A-Z]/.test(password)) return "A senha deve conter ao menos uma letra maiúscula.";
  if (!/[0-9]/.test(password)) return "A senha deve conter ao menos um número.";
  return null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
