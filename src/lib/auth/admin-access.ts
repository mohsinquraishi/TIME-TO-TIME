export type AdminAccessRecord = Readonly<{
  active?: unknown;
  role?: unknown;
  email?: unknown;
}>;

export function isActiveFullAdmin(record: AdminAccessRecord | undefined): boolean {
  return record?.active === true && record.role === "admin";
}

export function isVerifiedAdminIdentity(
  record: AdminAccessRecord | undefined,
  tokenEmail: string | undefined,
  emailVerified: boolean | undefined,
): boolean {
  if (emailVerified !== true || typeof tokenEmail !== "string" || typeof record?.email !== "string") {
    return false;
  }
  const allowedEmail = record.email.trim().toLowerCase();
  const verifiedEmail = tokenEmail.trim().toLowerCase();
  return allowedEmail.length > 0 && allowedEmail === verifiedEmail;
}

export function canAccessAdmin(
  record: AdminAccessRecord | undefined,
  tokenEmail: string | undefined,
  emailVerified: boolean | undefined,
): boolean {
  return isActiveFullAdmin(record) && isVerifiedAdminIdentity(record, tokenEmail, emailVerified);
}
