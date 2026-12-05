"use client";

import { PageHeader } from "@/components/ui";
import BrainstormBoard from "@/components/features/BrainstormBoard";
import { useCurrentUser } from "@/lib/auth";

export default function Page() {
  const me = useCurrentUser();
  return (
    <>
      <PageHeader title="MindCarve Brainstorm Space" subtitle="Collect, vote and approve ideas." />
      <BrainstormBoard canManage meId={me?.id ?? "u1"} />
    </>
  );
}
