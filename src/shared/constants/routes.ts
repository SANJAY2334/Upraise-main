/**
 * Admin portal route configuration.
 *
 * Defaults to `/portal-uprise` so the standard `/admin` path returns 404.
 * Override via `VITE_ADMIN_PATH` (e.g. `VITE_ADMIN_PATH=/control-9f3k2m`)
 * to give the admin a unique, private URL in production.
 *
 * Note: A separate URL reduces automated scanning noise, while actual access
 * control is enforced by authentication, RBAC, CSRF, and rate limiting.
 */
const rawAdminPath = (import.meta.env.VITE_ADMIN_PATH as string | undefined)?.trim();
const normalizedAdminPath = rawAdminPath ? `/${rawAdminPath.replace(/^\/+|\/+$/g, "")}` : "/portal-uprise";

export const ADMIN_ROUTES = {
  base: normalizedAdminPath,
  login: `${normalizedAdminPath}/login`,
  changePassword: `${normalizedAdminPath}/change-password`
} as const;

export function isAdminPath(pathname: string): boolean {
  return pathname === ADMIN_ROUTES.base || pathname.startsWith(`${ADMIN_ROUTES.base}/`);
}
