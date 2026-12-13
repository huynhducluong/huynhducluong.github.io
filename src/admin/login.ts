const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeAdminLoginEmail = (value: string): string | null => {
  const email = value.trim();
  return emailPattern.test(email) ? email : null;
};

export const MAGIC_LINK_NEUTRAL_MESSAGE = "If this email can sign in, a Magic Link has been sent.";
export const MAGIC_LINK_RATE_LIMIT_MESSAGE = "Too many requests. Wait before requesting another Magic Link.";
export const MAGIC_LINK_NETWORK_MESSAGE = "Could not connect. Check your connection and try again.";

export interface AdminLoginError {
  message?: string;
  name?: string;
  status?: number;
}

interface AdminLoginAuth {
  signInWithOtp: (credentials: {
    email: string;
    options: { emailRedirectTo: string; shouldCreateUser: false };
  }) => Promise<{ error: AdminLoginError | null }>;
  signInWithPassword: (credentials: {
    email: string;
    password: string;
  }) => Promise<{ error: AdminLoginError | null }>;
}

export interface AdminLoginAttempt {
  error: AdminLoginError | null;
  invalidEmail: boolean;
}

export const signInWithAdminPassword = async (
  auth: AdminLoginAuth,
  emailValue: string,
  password: string,
): Promise<AdminLoginAttempt> => {
  const email = normalizeAdminLoginEmail(emailValue);
  if (!email) return { error: null, invalidEmail: true };
  const { error } = await auth.signInWithPassword({ email, password });
  return { error, invalidEmail: false };
};

export const requestAdminMagicLink = async (
  auth: AdminLoginAuth,
  emailValue: string,
  emailRedirectTo: string,
): Promise<AdminLoginAttempt> => {
  const email = normalizeAdminLoginEmail(emailValue);
  if (!email) return { error: null, invalidEmail: true };
  const { error } = await auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false, emailRedirectTo },
  });
  return { error, invalidEmail: false };
};

export type MagicLinkErrorKind = "network" | "rate-limit" | "neutral";

export const magicLinkErrorKind = (error: AdminLoginError): MagicLinkErrorKind => {
  if (error.status === 429) return "rate-limit";
  if (
    error.status === 0
    || error.name === "AuthRetryableFetchError"
    || /failed to fetch|network(?:error| request)?/i.test(error.message ?? "")
  ) return "network";
  return "neutral";
};
