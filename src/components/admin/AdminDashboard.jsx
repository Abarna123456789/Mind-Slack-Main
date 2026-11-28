"use client";

import { Hash, ListChecks, MessageSquare, Siren, Users } from "lucide-react";
import Link from "next/link";
import { Badge, PageHeader, ProgressBar, StatCard } from "@/components/ui";
import { isOverdue } from "@/components/features/TaskBoard";
import { CHANNELS, DEMO_USERS, TASKS } from "@/lib/data";

export default function AdminDashboard() {
  const online = DEMO_USERS.filter((u) => u.presence === "online").length;
  const critical = TASKS.filter((t) => t.priority === "Critical" && t.status !== "Completed").length;
  const done = TASKS.filter((t) => t.status === "Completed").length;
  const pct = Math.round((done / TASKS.length) * 100);

  return (
    <div>
      <PageHeader
        title="Workspace Overview"
        subtitle="Optional summary of company communication, channels and tasks."
        action={
          <Link href="/admin/chats" className="btn-primary">
            <MessageSquare size={16} /> Open Chats Workspace
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Team Members" value={DEMO_USERS.length} icon={Users} hint={`${online} online now`} />
        <StatCard label="Channels & Groups" value={CHANNELS.length} icon={Hash} hint="Department, project & groups" />
        <StatCard label="Open Tasks" value={TASKS.length - done} icon={ListChecks} hint={`${TASKS.filter(isOverdue).length} overdue`} />
        <StatCard label="Critical Alerts" value={critical} icon={Siren} hint="Need attention" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold text-brand-text">Task completion</h3>
            <Badge tone="lavender">{pct}% complete</Badge>
          </div>
          <ProgressBar value={pct} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/admin/employees" className="btn-ghost !py-2 !text-xs">Manage Employees</Link>
            <Link href="/admin/channels" className="btn-ghost !py-2 !text-xs">Manage Channels</Link>
            <Link href="/admin/tasks" className="btn-ghost !py-2 !text-xs">Task Board</Link>
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-bold text-brand-text">Critical tasks</h3>
            <Link href="/admin/critical-tasks" className="text-xs font-semibold text-brand-primary underline">
              View all
            </Link>
          </div>
          <ul className="space-y-2.5">
            {TASKS.filter((t) => t.priority === "Critical").map((t) => (
              <li key={t.id} className="flex items-center justify-between rounded-xl border border-brand-border bg-brand-bg p-3">
                <div>
                  <div className="text-sm font-semibold text-brand-text">{t.title}</div>
                  <div className="text-xs text-brand-muted">Due {t.deadline}</div>
                </div>
                {isOverdue(t) ? <Badge tone="red">Overdue</Badge> : <Badge tone="lavender">{t.status}</Badge>}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
