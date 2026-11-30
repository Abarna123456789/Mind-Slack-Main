"use client";

import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  FolderKanban,
  Lock,
  Plus,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Avatar, Badge, Field, Modal, ProgressBar } from "@/components/ui";
import { getUser } from "@/lib/data";
import { useTasks } from "@/lib/taskStore";
import { PRIORITIES, STATUSES, isOverdue, priorityTone } from "./TaskBoard";

const today = () => new Date().toISOString().slice(0, 10);

export function ProjectTasksPanel({
  desktopOpen,
  mobileOpen,
  onCloseMobile,
  project,
  allUsers,
  me,
  isAdmin,
}) {
  const [tasks, setTasks] = useTasks();
  const [filter, setFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);

  const projectId = project?.rawId;
  const assignableUsers = useMemo(() => {
    const approved = allUsers.filter((u) => u.approved);
    const memberSet = new Set(project?.members || []);
    return [...approved].sort((a, b) => {
      const aIn = memberSet.has(a.id) ? 0 : 1;
      const bIn = memberSet.has(b.id) ? 0 : 1;
      return aIn - bIn;
    });
  }, [allUsers, project?.members]);

  const defaultAssignee = useMemo(() => {
    if (!isAdmin) return me?.id || "";
    const memberEmployee = assignableUsers.find(
      (u) => (project?.members || []).includes(u.id) && u.role === "employee"
    );
    return memberEmployee?.id || assignableUsers[0]?.id || me?.id || "";
  }, [isAdmin, assignableUsers, project?.members, me?.id]);

  const [form, setForm] = useState({
    title: "",
    description: "",
    assigneeId: defaultAssignee,
    priority: "Medium",
    deadline: today(),
  });

  const projectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === projectId),
    [tasks, projectId]
  );

  const filteredTasks = useMemo(() => {
    return projectTasks.filter((t) => {
      if (filter === "mine") return t.assigneeId === me?.id;
      if (filter === "open") return t.status !== "Completed";
      if (filter === "done") return t.status === "Completed";
      return true;
    });
  }, [projectTasks, filter, me?.id]);

  if ((!desktopOpen && !mobileOpen) || !project || !me) return null;

  const doneCount = projectTasks.filter((t) => t.status === "Completed").length;
  const pct = projectTasks.length
    ? Math.round((doneCount / projectTasks.length) * 100)
    : 0;

  const openCreateModal = () => {
    setForm({
      title: "",
      description: "",
      assigneeId: isAdmin ? defaultAssignee : me.id,
      priority: "Medium",
      deadline: today(),
    });
    setModalOpen(true);
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const targetAssignee = isAdmin ? form.assigneeId || me.id : me.id;
    const newTask = {
      id: `t${Date.now()}`,
      title: form.title.trim(),
      description: form.description.trim(),
      projectId,
      assigneeId: targetAssignee,
      assignedBy: me.id,
      priority: form.priority,
      status: "To Do",
      deadline: form.deadline || today(),
      progress: 0,
      comments: 0,
      attachments: 0,
    };
    setTasks((prev) => [newTask, ...prev]);
    setModalOpen(false);
  };

  const updateTaskStatus = (id, status) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const progress =
          status === "Completed"
            ? 100
            : status === "To Do"
            ? 0
            : status === "Under Review"
            ? Math.max(t.progress, 85)
            : Math.max(t.progress, 40);
        return { ...t, status, progress };
      })
    );
  };

  const reassignTask = (id, assigneeId) => {
    if (!isAdmin) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, assigneeId, assignedBy: me.id } : t
      )
    );
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <aside
      className={`${
        mobileOpen ? "fixed inset-y-0 right-0 z-40 flex" : "hidden"
      } ${
        desktopOpen ? "lg:static lg:flex" : "lg:hidden"
      } w-full max-w-sm animate-slide-left flex-col border-l border-brand-border bg-white shadow-pop lg:w-[360px] lg:shrink-0 lg:shadow-none xl:w-[390px]`}
    >
      {/* Header */}
      <div className="border-b border-brand-border bg-brand-lavender/60 px-4 py-3.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-sm font-bold text-brand-deep">
              <FolderKanban size={16} className="shrink-0 text-brand-primary" />
              <span>Project Tasks</span>
              <span className="rounded-full bg-brand-primary px-2 py-0.5 text-[10px] font-bold text-white">
                {projectTasks.length}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-brand-muted">
              #{project.title}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1 rounded-xl bg-brand-primary px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-brand-deep"
            >
              <Plus size={14} />
              {isAdmin ? "Assign Task" : "Add My Task"}
            </button>
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-brand-muted hover:bg-white hover:text-brand-text lg:hidden"
              aria-label="Close project tasks"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Project completion progress */}
        <div className="mt-3">
          <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-brand-muted">
            <span>
              {doneCount} of {projectTasks.length} completed
            </span>
            <span className="text-brand-primary">{pct}%</span>
          </div>
          <ProgressBar value={pct} />
        </div>

        {/* Filter pills */}
        <div className="mt-3 flex gap-1 rounded-xl border border-brand-border bg-white p-1 text-[11px] font-semibold">
          {[
            ["all", `All (${projectTasks.length})`],
            ["mine", "My Tasks"],
            ["open", "Open"],
            ["done", "Done"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`flex-1 rounded-lg py-1 transition ${
                filter === key
                  ? "bg-brand-primary text-white"
                  : "text-brand-muted hover:bg-brand-lavender hover:text-brand-text"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Role capability hint */}
      <div className="flex items-center justify-between border-b border-brand-border bg-brand-bg px-4 py-2 text-[11px] text-brand-muted">
        <span className="flex items-center gap-1.5">
          {isAdmin ? (
            <>
              <UserCheck size={13} className="text-brand-primary" />
              Admin: Assign tasks to any employee
            </>
          ) : (
            <>
              <Lock size={13} className="text-brand-primary" />
              Employee: Add your own tasks
            </>
          )}
        </span>
      </div>

      {/* Task List */}
      <div className="flex-1 space-y-3 overflow-y-auto bg-brand-bg/50 p-3.5">
        {filteredTasks.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-brand-border bg-white p-6 text-center">
            <CheckCircle2 size={24} className="mx-auto text-brand-primary/60" />
            <div className="mt-2 text-xs font-semibold text-brand-text">
              {projectTasks.length === 0
                ? "No tasks in this project yet"
                : "No tasks match this filter"}
            </div>
            <p className="mt-1 text-[11px] text-brand-muted">
              {isAdmin
                ? "Assign the first task to a project member."
                : "Create your own task for this project."}
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="btn-ghost mt-3 !px-3 !py-1.5 !text-xs"
            >
              <Plus size={13} />
              {isAdmin ? "Assign Task" : "Add My Task"}
            </button>
          </div>
        ) : (
          filteredTasks.map((t) => {
            const assignee =
              allUsers.find((u) => u.id === t.assigneeId) || getUser(t.assigneeId);
            const assigner =
              allUsers.find((u) => u.id === t.assignedBy) || getUser(t.assignedBy);
            const isMine = t.assigneeId === me.id;
            const isSelfCreated = t.assignedBy === t.assigneeId;
            const over = isOverdue(t);
            const canEditStatus = isAdmin || isMine;
            const canDelete = isAdmin || (isMine && isSelfCreated);

            return (
              <div
                key={t.id}
                className={`rounded-2xl border bg-white p-3.5 transition ${
                  t.priority === "Critical"
                    ? "border-red-300"
                    : isMine
                    ? "border-brand-primary/40"
                    : "border-brand-border"
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge tone={priorityTone(t.priority)}>
                      {t.priority === "Critical" && <AlertTriangle size={11} />}
                      {t.priority}
                    </Badge>
                    {over && <Badge tone="red">Overdue</Badge>}
                    {isSelfCreated && <Badge tone="lavender">Self-added</Badge>}
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => deleteTask(t.id)}
                      className="rounded-lg p-1 text-brand-muted hover:bg-red-50 hover:text-red-600"
                      title="Delete task"
                      aria-label="Delete task"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>

                <h4 className="text-sm font-bold leading-snug text-brand-text">
                  {t.title}
                </h4>
                {t.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-brand-muted">
                    {t.description}
                  </p>
                )}

                <div className="mt-2.5 flex items-center gap-2">
                  <div className="flex-1">
                    <ProgressBar value={t.progress} />
                  </div>
                  <span className="text-[11px] font-semibold text-brand-muted">
                    {t.progress}%
                  </span>
                </div>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-brand-muted">
                  <span className="flex items-center gap-1">
                    <CalendarDays size={12} /> {t.deadline}
                  </span>
                  {!isSelfCreated && assigner && (
                    <span className="truncate">Assigned by {assigner.name.split(" ")[0]}</span>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 border-t border-brand-border/60 pt-2.5">
                  {isAdmin ? (
                    <div className="flex min-w-0 flex-1 items-center gap-1.5">
                      <Avatar name={assignee?.name || "?"} size={24} />
                      <select
                        className="min-w-0 flex-1 truncate rounded-lg border border-brand-border bg-brand-bg px-1.5 py-1 text-[11px] font-semibold text-brand-text"
                        value={t.assigneeId}
                        onChange={(e) => reassignTask(t.id, e.target.value)}
                        aria-label="Reassign task"
                        title="Reassign employee"
                      >
                        {assignableUsers.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.id === me.id ? `${u.name} (You)` : u.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <div className="flex min-w-0 items-center gap-1.5">
                      <Avatar name={assignee?.name || "?"} size={24} />
                      <span className="truncate text-xs font-semibold text-brand-text">
                        {isMine ? "You" : assignee?.name}
                      </span>
                    </div>
                  )}

                  {canEditStatus ? (
                    <select
                      className="rounded-lg border border-brand-border bg-white px-2 py-1 text-[11px] font-semibold text-brand-text"
                      value={t.status}
                      onChange={(e) => updateTaskStatus(t.id, e.target.value)}
                      aria-label="Update task status"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Badge tone={t.status === "Completed" ? "green" : "grey"}>
                      {t.status}
                    </Badge>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create / Assign Task Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          isAdmin
            ? `Assign task in #${project.title}`
            : `Add your task in #${project.title}`
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Field label="Task Title">
            <input
              className="input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Finalize API schema for sprint"
              required
            />
          </Field>

          <Field label="Description">
            <textarea
              className="input min-h-20"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Add details or acceptance criteria..."
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            {isAdmin ? (
              <Field label="Assign to Employee">
                <select
                  className="input"
                  value={form.assigneeId}
                  onChange={(e) =>
                    setForm({ ...form, assigneeId: e.target.value })
                  }
                >
                  {assignableUsers.map((u) => {
                    const isMember = (project.members || []).includes(u.id);
                    return (
                      <option key={u.id} value={u.id}>
                        {u.name}
                        {u.id === me.id ? " (You)" : ""}
                        {isMember ? " · Member" : ""}
                      </option>
                    );
                  })}
                </select>
              </Field>
            ) : (
              <Field label="Assigned To">
                <div className="flex items-center gap-2 rounded-xl border border-brand-border bg-brand-lavender/60 px-3 py-2 text-sm font-semibold text-brand-deep">
                  <Avatar name={me.name} size={24} />
                  <span className="truncate">{me.name} (Yourself)</span>
                </div>
              </Field>
            )}

            <Field label="Priority">
              <select
                className="input"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Deadline">
            <input
              type="date"
              className="input"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: e.target.value })}
            />
          </Field>

          {!isAdmin && (
            <p className="rounded-xl border border-brand-border bg-brand-bg px-3 py-2 text-xs text-brand-muted">
              You are creating a personal task in this project. Only Admins can assign tasks to other employees.
            </p>
          )}

          <button type="submit" className="btn-primary w-full">
            {isAdmin ? "Create & Assign Task" : "Add My Task"}
          </button>
        </form>
      </Modal>
    </aside>
  );
}
