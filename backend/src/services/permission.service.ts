import type { Role } from "../lib/types";

/** Regras de permissão puras — testadas em tests/unit/permission.service.test.ts */
export function canAccessAdmin(role: Role | undefined | null): boolean {
  return role === "ADMIN";
}

export function canEditReview(requesterId: string, reviewUserId: string, role: Role): boolean {
  return requesterId === reviewUserId || role === "ADMIN";
}

export function canDeleteReview(requesterId: string, reviewUserId: string, role: Role): boolean {
  return canEditReview(requesterId, reviewUserId, role);
}

export function canAccessOwnData(requesterId: string, ownerId: string, role: Role): boolean {
  return requesterId === ownerId || role === "ADMIN";
}

export function requireRole(role: Role | undefined | null, allowed: Role[]): boolean {
  return role != null && allowed.includes(role);
}
