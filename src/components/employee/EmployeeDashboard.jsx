"use client";

import { CalendarDays, Hash, ListChecks, Megaphone, MessageSquare, Siren } from "lucide-react";
import Link from "next/link";
import { Badge, PageHeader, ProgressBar, StatCard } from "@/components/ui";
import { isOverdue } from "@/components/features/TaskBoard";
import { useCurrentUser } from "@/lib/auth";
import { CHANNELS, NOTIFICATIONS, TASKS } from "@/lib/data";

export default function EmployeeDashboard() {
  const me = useCurrentUser();
  if (!me) return null;
  const mine = TASKS.filter((t) => t.assigneeId === me.id);
  const myChannels = CHANNELS.filter((c) => c.members.includes(me.id));

  return (
    <div>
      <PageHeader
        title="Workspace Overview"
        subtitle={`Summary for ${me.name} (${me.department}).`}
        action={
          <Link href="/employee/chats" className="btn-primary">
            <MessageSquare size={16} /> Open Chats Workspace
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="My Tasks" value={mine.length} icon={ListChecks} hint={`${mine.filter((t) => t.status === "Completed").length} completed`} />
        <StatCard label="Critical / Overdue" value={mine.filter((t) => t.priority === "Critical" || isOverdue(t)).length} icon={Siren} />
        <StatCard label="My Channels & Groups" value={myChannels.length} icon={Hash} />
        <StatCard label="Unread Activity" value={NOTIFICATIONS.filter((n) => !n.read).length} icon={Megaphone} />
      </div>

      <div className="mt-6 card p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-bold text-brand-text">Assigned tasks</h3>
          <Link href="/employee/tasks" className="text-xs font-semibold text-brand-primary underline">
            View task board
          </Link>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {mine.map((t) => (
            <div key={t.id} className="rounded-xl border border-brand-border bg-brand-bg p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-semibold text-brand-text">{t.title}</span>
                <Badge tone={t.priority === "Critical" ? "red" : "lavender"}>{t.priority}</Badge>
              </div>
              <div className="mt-2 flex items-center gap-3 text-xs text-brand-muted">
                <CalendarDays size={13} /> {t.deadline} · {t.status}
              </div>
              <div className="mt-3"><ProgressBar value={t.progress} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
