"use client";

import { Ban, Check, Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar, Badge, Field, Modal, PageHeader } from "@/components/ui";
import { allUsers, saveUserOverride } from "@/lib/auth";
import { DEMO_USERS } from "@/lib/data";

export default function EmployeeManagement() {
  const [users, setUsers] = useState(DEMO_USERS);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    department: "Design",
    role: "employee",
    password: "",
  });

  useEffect(() => {
    setUsers(allUsers());
  }, []);

  const patch = (id, p) => {
    setUsers((us) =>
      us.map((u) => {
        if (u.id !== id) return u;
        const updated = { ...u, ...p };
        saveUserOverride(updated);
        return updated;
      })
    );
  };

  const list = users.filter((u) =>
    (u.name + u.email + u.department).toLowerCase().includes(q.toLowerCase())
  );
  const pending = users.filter((u) => !u.approved);

  const add = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    const newUser = {
      id: `u${Date.now()}`,
      name: form.name.trim(),
      username: (form.username.trim() || form.email.split("@")[0]).toLowerCase(),
      email: form.email.trim(),
      role: form.role,
      department: form.department,
      designation: form.role === "admin" ? "Administrator" : "Team Member",
      presence: "online",
      active: true,
      approved: true,
      password: form.password || "welcome123",
    };
    saveUserOverride(newUser);
    setUsers([...users, newUser]);
    setOpen(false);
    setForm({ name: "", username: "", email: "", department: "Design", role: "employee", password: "" });
  };

  return (
    <div>
      <PageHeader
        title="Employee & Admin Management"
        subtitle="Approve registrations, create admin or employee accounts, and manage access."
        action={
          <button className="btn-primary" onClick={() => setOpen(true)}>
            <Plus size={16} /> Add member
          </button>
        }
      />

      {pending.length > 0 && (
        <div className="card mb-6 border-brand-primary/30 bg-brand-lavender p-5">
          <h3 className="mb-3 font-bold text-brand-deep">Registration requests ({pending.length})</h3>
          <div className="space-y-3">
            {pending.map((u) => (
              <div key={u.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-brand-border bg-white p-3">
                <Avatar name={u.name} />
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-brand-text">{u.name}</div>
                  <div className="text-xs text-brand-muted">
                    {u.email} · {u.department}
                  </div>
                </div>
                <button className="btn-primary !py-2" onClick={() => patch(u.id, { approved: true })}>
                  <Check size={16} /> Approve
                </button>
                <button className="btn-ghost !py-2" onClick={() => setUsers(users.filter((x) => x.id !== u.id))}>
                  <X size={16} /> Reject
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
        <input
          className="input !pl-10"
          placeholder="Search employees"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-brand-lavender text-xs uppercase text-brand-muted">
            <tr>
              <th className="p-3">Member</th>
              <th className="p-3">Department</th>
              <th className="p-3">Role</th>
              <th className="p-3">Status</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.filter((u) => u.approved).map((u) => (
              <tr key={u.id} className="border-t border-brand-border/60">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={u.name} presence={u.presence} />
                    <div>
                      <div className="font-semibold text-brand-text">{u.name}</div>
                      <div className="text-xs text-brand-muted">{u.email}</div>
                    </div>
                  </div>
                </td>
                <td className="p-3 text-brand-text">{u.department}</td>
                <td className="p-3">
                  <select
                    className="rounded-lg border border-brand-border bg-white px-2 py-1.5 text-xs font-medium capitalize text-brand-text"
                    value={u.role}
                    onChange={(e) => patch(u.id, { role: e.target.value })}
                  >
                    <option value="admin">admin</option>
                    <option value="manager">manager</option>
                    <option value="employee">employee</option>
                  </select>
                </td>
                <td className="p-3">
                  {u.active ? <Badge tone="green">Active</Badge> : <Badge tone="red">Deactivated</Badge>}
                </td>
                <td className="p-3 text-right">
                  <button
                    className="btn-ghost !px-3 !py-1.5 !text-xs"
                    onClick={() => patch(u.id, { active: !u.active })}
                  >
                    <Ban size={14} />
                    {u.active ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Add admin or employee">
        <form onSubmit={add} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name">
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </Field>
            <Field label="Username">
              <input className="input" placeholder="e.g. rahul" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
            </Field>
          </div>
          <Field label="Email">
            <input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Department">
              <select className="input" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })}>
                {["Management", "Design", "Development", "Content", "Marketing", "HR"].map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Field>
            <Field label="Role">
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="employee">Employee</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
          </div>
          <Field label="Password">
            <input
              className="input"
              type="password"
              placeholder="Set login password (default: welcome123)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
          </Field>
          <button className="btn-primary w-full">Create account</button>
        </form>
      </Modal>
    </div>
  );
}
