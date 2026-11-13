"use client";

import { useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useAppSelector } from "../../infrastructure/rtk/store";

export interface UseAuthGuardOptions {
  requireAuth?: boolean;
  redirectTo?: string;
}

export function useAuthGuard(options: UseAuthGuardOptions = {}) {
  const { requireAuth = true, redirectTo } = options;
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (isLoading) return;

    if (requireAuth && !isAuthenticated) {
      const returnUrl = encodeURIComponent(pathname);
      const target = redirectTo || `/login?returnUrl=${returnUrl}`;
      router.replace(target);
    } else if (!requireAuth && isAuthenticated) {
      const returnUrl = searchParams.get("returnUrl") || "/";
      const target = redirectTo || returnUrl;
      router.replace(target);
    }
  }, [isLoading, isAuthenticated, requireAuth, redirectTo, pathname, searchParams, router]);

  return { user, isAuthenticated, isLoading };
}
