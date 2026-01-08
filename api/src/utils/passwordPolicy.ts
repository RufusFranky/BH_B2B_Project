import { config } from '../config.js';

export function validatePassword(password: string): { ok: boolean; message?: string } {
  if (password.length < config.passwordMinLength) {
    return { ok: false, message: `Password must be at least ${config.passwordMinLength} characters.` };
  }
  // Baseline complexity: upper + lower + number + special
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);

  if (!(hasUpper && hasLower && hasNumber && hasSpecial)) {
    return { ok: false, message: 'Password must include upper, lower, number, and special character.' };
  }
  return { ok: true };
}
