"use client";

import { PageHeader } from "@/components/ui";
import TaskBoard from "@/components/features/TaskBoard";
import { useCurrentUser } from "@/lib/auth";

export default function Page() {
  const me = useCurrentUser();
  return (
    <>
      <PageHeader title="Critical Tasks" subtitle="Urgent items assigned to you." />
      <TaskBoard scope="mine" canCreate={false} criticalOnly meId={me?.id} />
    </>
  );
}
