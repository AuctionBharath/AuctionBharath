"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";

export function AuthSync() {
  useEffect(() => {
    const onAuthChange = () => {
      useAuthStore.getState().logout();
    };
    window.addEventListener("auth-change", onAuthChange);
    return () => window.removeEventListener("auth-change", onAuthChange);
  }, []);
  return null;
}
