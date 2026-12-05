"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { currentUser, homeFor } from "@/lib/auth";

export default function Index() {
  const router = useRouter();
  useEffect(() => {
    const u = currentUser();
    router.replace(u ? homeFor(u.role) : "/admin/login");
  }, [router]);
  return null;
}
