"use client";

import { AlertTriangle, CalendarDays, FolderKanban, MessageSquare, Paperclip, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar, Badge, Field, Modal, ProgressBar } from "@/components/ui";
import { allUsers } from "@/lib/auth";
import { CHANNELS, DEMO_USERS, getUser } from "@/lib/data";
import { useTasks } from "@/lib/taskStore";

export const STATUSES = ["To Do", "In Progress", "Under Review", "Completed", "On Hold"];
export const PRIORITIES = ["Low", "Medium", "High", "Critical"];

const today = () => new Date().toISOString().slice(0, 10);
export const isOverdue = (t) => t.status !== "Completed" && t.deadline < today();

export const priorityTone = (p) =>
  p === "Critical" ? "red" : p === "High" ? "purple" : p === "Medium" ? "lavender" : "grey";

function TaskCard({ t, onStatus, projectLabel }) {
  const a = getUser(t.assigneeId);
  const over = isOverdue(t);
  return (
    <div className={`card p-4 ${t.priority === "Critical" ? "!border-red-300" : ""}`}>
      <div className="mb-2 flex flex-wrap items-start justify-between gap-1.5">
        <Badge tone={priorityTone(t.priority)}>
          {t.priority === "Critical" && <AlertTriangle size={12} />}
          {t.priority}
        </Badge>
        {over && <Badge tone="red">Overdue</Badge>}
      </div>
      <div className="font-semibold leading-snug text-brand-text">{t.title}</div>
      <p className="mt-1 line-clamp-2 text-xs text-brand-muted">{t.description}</p>
      {projectLabel && (
        <div className="mt-2 inline-flex items-center gap-1 rounded-lg bg-brand-lavender px-2 py-0.5 text-[10px] font-semibold text-brand-primary">
          <FolderKanban size={11} /> #{projectLabel}
        </div>
      )}
      <div className="mt-3"><ProgressBar value={t.progress} /></div>
      <div className="mt-1 text-right text-[11px] text-brand-muted">{t.progress}%</div>
      <div className="mt-2 flex items-center justify-between text-xs text-brand-muted">
        <span className="flex items-center gap-1"><CalendarDays size={13} /> {t.deadline}</span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-1"><MessageSquare size={13} />{t.comments}</span>
          <span className="flex items-center gap-1"><Paperclip size={13} />{t.attachments}</span>
        </span>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-brand-border/60 pt-3">
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={a?.name || "?"} size={26} />
          <span className="truncate text-xs font-medium text-brand-text">{a?.name}</span>
        </div>
        <select
          className="rounded-lg border border-brand-border bg-white px-2 py-1 text-xs font-medium text-brand-text"
          value={t.status}
          onChange={(e) => onStatus(e.target.value)}
          aria-label="Update status"
        >
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );
}

export default function TaskBoard({
  scope,
  canCreate,
  canAssign,
  criticalOnly = false,
  meId,
}) {
  const allowAssign = canAssign ?? canCreate;
  const [tasks, setTasks] = useTasks();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState("board");
  const [filter, setFilter] = useState("All");
  const [form, setForm] = useState({
    title: "",
    description: "",
    projectId: "",
    assigneeId: "u3",
    priority: "Medium",
    deadline: today(),
  });

  const usersList = useMemo(() => allUsers().filter((u) => u.approved), []);
  const projectChannels = useMemo(
    () => CHANNELS.filter((c) => c.type === "project"),
    []
  );
  const projectMap = useMemo(
    () => Object.fromEntries(projectChannels.map((c) => [c.id, c.name])),
    [projectChannels]
  );

  const visible = useMemo(
    () =>
      tasks
        .filter((t) => (scope === "mine" ? t.assigneeId === meId : true))
        .filter((t) => (criticalOnly ? t.priority === "Critical" || t.priority === "High" || isOverdue(t) : true))
        .filter((t) => (filter === "All" ? true : t.priority === filter)),
    [tasks, scope, meId, criticalOnly, filter]
  );

  const setStatus = (id, status) =>
    setTasks((ts) =>
      ts.map((t) =>
        t.id === id
          ? { ...t, status, progress: status === "Completed" ? 100 : t.progress }
          : t
      )
    );

  const create = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const targetAssignee = allowAssign ? form.assigneeId : meId || "u3";
    setTasks((ts) => [
      {
        id: `t${Date.now()}`,
        title: form.title.trim(),
        description: form.description.trim(),
        projectId: form.projectId || undefined,
        assigneeId: targetAssignee,
        assignedBy: meId || "u1",
        priority: form.priority,
        status: "To Do",
        deadline: form.deadline,
        progress: 0,
        comments: 0,
        attachments: 0,
      },
      ...ts,
    ]);
    setOpen(false);
    setForm({
      title: "",
      description: "",
      projectId: "",
      assigneeId: allowAssign ? "u3" : meId || "u3",
      priority: "Medium",
      deadline: today(),
    });
  };

  const overdue = visible.filter(isOverdue).length;

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        {criticalOnly && overdue > 0 && (
          <div className="flex w-full items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            <AlertTriangle size={18} /> {overdue} task{overdue > 1 ? "s are" : " is"} overdue and need immediate attention.
          </div>
        )}
        <div className="flex gap-1 rounded-xl border border-brand-border bg-white p-1">
          {["board", "list"].map((v) => (
            <button key={v} onClick={() => setView(v)} className={`rounded-lg px-3 py-1.5 text-sm font-semibold capitalize transition ${view === v ? "bg-brand-primary text-white" : "text-brand-muted hover:bg-brand-lavender hover:text-brand-text"}`}>{v}</button>
          ))}
        </div>
        <select className="input !w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option>All</option>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        {canCreate && (
          <button
            className="btn-primary ml-auto"
            onClick={() => {
              setForm((prev) => ({
                ...prev,
                assigneeId: allowAssign ? prev.assigneeId : meId || "u3",
              }));
              setOpen(true);
            }}
          >
            <Plus size={16} /> {allowAssign ? "New task" : "Add my task"}
          </button>
        )}
      </div>

      {view === "board" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          {STATUSES.map((s) => {
            const col = visible.filter((t) => t.status === s);
            return (
              <div key={s} className="rounded-2xl border border-brand-border bg-brand-lavender/60 p-3">
                <div className="mb-3 flex items-center justify-between px-1">
                  <span className="text-sm font-bold text-brand-deep">{s}</span>
                  <span className="rounded-full bg-brand-primary px-2 py-0.5 text-xs font-bold text-white">{col.length}</span>
                </div>
                <div className="space-y-3">
                  {col.map((t) => (
                    <TaskCard
                      key={t.id}
                      t={t}
                      onStatus={(st) => setStatus(t.id, st)}
                      projectLabel={t.projectId ? projectMap[t.projectId] : undefined}
                    />
                  ))}
                  {col.length === 0 && <div className="rounded-xl border border-dashed border-brand-border bg-white/70 p-4 text-center text-xs text-brand-muted">No tasks</div>}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-brand-lavender text-xs uppercase text-brand-muted">
              <tr><th className="p-3">Task</th><th className="p-3">Project</th><th className="p-3">Assignee</th><th className="p-3">Priority</th><th className="p-3">Deadline</th><th className="p-3">Progress</th><th className="p-3">Status</th></tr>
            </thead>
            <tbody>
              {visible.map((t) => (
                <tr key={t.id} className="border-t border-brand-border/60">
                  <td className="p-3 font-semibold text-brand-text">{t.title}</td>
                  <td className="p-3 text-xs text-brand-primary">{t.projectId && projectMap[t.projectId] ? `#${projectMap[t.projectId]}` : "—"}</td>
                  <td className="p-3 text-brand-text">{getUser(t.assigneeId)?.name}</td>
                  <td className="p-3"><Badge tone={priorityTone(t.priority)}>{t.priority}</Badge></td>
                  <td className="p-3 text-brand-muted">{t.deadline} {isOverdue(t) && <Badge tone="red">Overdue</Badge>}</td>
                  <td className="w-40 p-3"><ProgressBar value={t.progress} /></td>
                  <td className="p-3">
                    <select className="rounded-lg border border-brand-border bg-white px-2 py-1 text-xs text-brand-text" value={t.status} onChange={(e) => setStatus(t.id, e.target.value)}>
                      {STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={allowAssign ? "Create & assign task" : "Add your own task"}>
        <form onSubmit={create} className="space-y-4">
          <Field label="Title"><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Task title" required /></Field>
          <Field label="Description"><textarea className="input min-h-24" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <Field label="Project Channel (Optional)">
            <select className="input" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })}>
              <option value="">General (No project)</option>
              {projectChannels.map((c) => <option key={c.id} value={c.id}>#{c.name}</option>)}
            </select>
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            {allowAssign ? (
              <Field label="Assign to">
                <select className="input" value={form.assigneeId} onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}>
                  {(usersList.length ? usersList : DEMO_USERS.filter((u) => u.approved)).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </Field>
            ) : (
              <Field label="Assigned to">
                <input className="input bg-brand-lavender/60 font-semibold text-brand-deep" value={`${getUser(meId)?.name || "You"} (Self)`} disabled />
              </Field>
            )}
            <Field label="Priority">
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Deadline"><input type="date" className="input" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></Field>
          <button className="btn-primary w-full">{allowAssign ? "Create task" : "Add my task"}</button>
        </form>
      </Modal>
    </div>
  );
}
