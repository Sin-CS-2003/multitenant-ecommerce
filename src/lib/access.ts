import { ClientUser } from "payload";
import type { User } from "@/payload-types";

export const isSuperAdmin = (user: User | ClientUser | null) => {
  return Boolean(user?.roles?.includes("super-admin"));
};

/** IDs of every tenant the user belongs to (works for depth 0 and populated tenants). */
export const getUserTenantIds = (user: User | ClientUser | null): string[] => {
  const tenants = (user as User | null)?.tenants ?? [];
  return tenants
    .map((entry) =>
      typeof entry.tenant === "string" ? entry.tenant : entry.tenant?.id
    )
    .filter((id): id is string => Boolean(id));
};
