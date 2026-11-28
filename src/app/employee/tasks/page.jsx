"use client";

import { PageHeader } from "@/components/ui";
import TaskBoard from "@/components/features/TaskBoard";
import { useCurrentUser } from "@/lib/auth";

export default function Page() {
  const me = useCurrentUser();
  return (
    <>
      <PageHeader title="Assigned Tasks" subtitle="Update the status of your tasks." />
      <TaskBoard scope="mine" canCreate={false} meId={me?.id} />
    </>
  );
}
