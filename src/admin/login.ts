const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeAdminLoginEmail = (value: string): string | null => {
  const email = value.trim();
  return emailPattern.test(email) ? email : null;
};

export const MAGIC_LINK_NEUTRAL_MESSAGE = "If this email can sign in, a Magic Link has been sent.";
export const MAGIC_LINK_RATE_LIMIT_MESSAGE = "Too many requests. Wait before requesting another Magic Link.";
export const MAGIC_LINK_NETWORK_MESSAGE = "Could not connect. Check your connection and try again.";

interface MagicLinkError {
  message?: string;
  name?: string;
  status?: number;
}

export type MagicLinkErrorKind = "network" | "rate-limit" | "neutral";

export const magicLinkErrorKind = (error: MagicLinkError): MagicLinkErrorKind => {
  if (error.status === 429) return "rate-limit";
  if (
    error.status === 0
    || error.name === "AuthRetryableFetchError"
    || /failed to fetch|network(?:error| request)?/i.test(error.message ?? "")
  ) return "network";
  return "neutral";
};
