/** Form checks shared by the authentication forms. Supabase enforces its own rules too. */
export const PASSWORD_MIN_LENGTH = 8;

export function isEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** 7 to 15 digits, with an optional leading +. Spaces and dashes are ignored. */
export function normalizePhone(value: string): string | null {
  const phone = value.replace(/[\s()-]/g, "");
  return /^\+?\d{7,15}$/.test(phone) ? phone : null;
}

export function passwordError(password: string): string | undefined {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
}

/** Turns a Supabase Auth error into a safe, plain message. */
export function authErrorMessage(error: { code?: string; status?: number }): string {
  switch (error.code) {
    case "invalid_credentials":
      return "The email or password is not correct.";
    case "email_not_confirmed":
      return "Verify your email address before signing in. Check your inbox and spam folder.";
    case "weak_password":
      return "That password is too weak. Use a longer one with letters and numbers.";
    case "same_password":
      return "Choose a password that is different from your current one.";
  }
  if (error.status === 429) return "Too many attempts. Please wait a few minutes and try again.";
  return "Something went wrong. Please try again.";
}

export const NETWORK_ERROR = "We could not reach the sign-in service. Please try again.";
