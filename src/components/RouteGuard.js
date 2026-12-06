"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { mockAuth } from "@/utils/authMock";
import { ROUTES } from "@/utils/routes";

export default function RouteGuard({ children, allowedRoles = [] }) {
  const router = useRouter();

  useEffect(() => {
    if (!mockAuth.isAuthenticated) {
      router.replace(ROUTES.LOGIN);
      return;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(mockAuth.role)) {
      router.replace(ROUTES.UNAUTHORIZED);
    }
  }, [router, allowedRoles]);

  if (!mockAuth.isAuthenticated) return null;
  if (allowedRoles.length > 0 && !allowedRoles.includes(mockAuth.role)) return null;

  return children;
}