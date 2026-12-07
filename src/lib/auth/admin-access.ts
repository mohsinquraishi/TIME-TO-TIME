export type AdminAccessRecord = {
  active?: unknown;
  role?: unknown;
};

export function isActiveFullAdmin(record: AdminAccessRecord | undefined): boolean {
  return record?.active === true && record.role === "admin";
}

export function isVerifiedAdminIdentity(
  record: AdminAccessRecord & { email?: unknown },
  tokenEmail: string | undefined,
  emailVerified: boolean | undefined,
): boolean {
  if (emailVerified !== true || typeof tokenEmail !== "string" || typeof record.email !== "string") {
    return false;
  }
  return record.email.trim().toLowerCase() === tokenEmail.trim().toLowerCase();
}
