export type AdminAccessRecord = {
  active?: unknown;
  role?: unknown;
};

export function isActiveFullAdmin(record: AdminAccessRecord | undefined): boolean {
  return record?.active === true && record.role === "admin";
}
