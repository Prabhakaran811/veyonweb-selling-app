"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import { AdminLoginCard } from "@/components/admin/AdminLoginCard";

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, authLoading } = useStore();

  useEffect(() => {
    if (!authLoading && user && (user.role === "ADMIN" || user.role === "WAREHOUSE")) {
      router.replace("/admin");
    }
  }, [authLoading, user, router]);

  return <AdminLoginCard onSuccess={() => router.replace("/admin")} />;
}
