"use client";

import { PageHeader } from "@/components/ui";
import TaskBoard from "@/components/features/TaskBoard";
import { useCurrentUser } from "@/lib/auth";

export default function Page() {
  const me = useCurrentUser();
  return (
    <>
      <PageHeader title="Task Management" subtitle="Create, assign and track every task." />
      <TaskBoard scope="all" canCreate canAssign meId={me?.id} />
    </>
  );
}
