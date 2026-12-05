"use client";

import { PageHeader } from "@/components/ui";
import TaskBoard from "@/components/features/TaskBoard";
import { useCurrentUser } from "@/lib/auth";

export default function Page() {
  const me = useCurrentUser();
  return (
    <>
      <PageHeader title="Critical Tasks" subtitle="Urgent and high-priority work, overdue alerts included." />
      <TaskBoard scope="all" canCreate criticalOnly meId={me?.id} />
    </>
  );
}
