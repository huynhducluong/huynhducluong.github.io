const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeAdminLoginEmail = (value: string): string | null => {
  const email = value.trim();
  return emailPattern.test(email) ? email : null;
};
