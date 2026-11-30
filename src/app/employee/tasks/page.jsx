"use client";

import { PageHeader } from "@/components/ui";
import TaskBoard from "@/components/features/TaskBoard";
import { useCurrentUser } from "@/lib/auth";

export default function Page() {
  const me = useCurrentUser();
  return (
    <>
      <PageHeader title="My Tasks" subtitle="Manage assigned tasks or add your own tasks." />
      <TaskBoard scope="mine" canCreate canAssign={false} meId={me?.id} />
    </>
  );
}
