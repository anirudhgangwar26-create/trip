import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { generatePassword } from '../utils/generatePassword.js';

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, env.bcryptRounds);
}

export async function comparePassword(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}

export function createTemporaryPassword(providedPassword) {
  if (providedPassword && providedPassword.trim().length >= 6) {
    return providedPassword.trim();
  }
  return generatePassword(10);
}
