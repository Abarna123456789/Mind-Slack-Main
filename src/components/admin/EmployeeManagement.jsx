"use client";

import { Check, Mail, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { Avatar, Badge, Field, Modal, PageHeader } from "@/components/ui";
import {
  allUsers,
  approvePasswordReset,
  currentUser,
  deleteEmployee,
  passwordResetRequests,
  saveUserOverride,
} from "@/lib/auth";

const EMPTY_FORM = { name: "", username: "", email: "", phone: "", department: "Design", designation: "", password: "" };

export default function EmployeeManagement() {
  const [users, setUsers] = useState([]);
  const [admin, setAdmin] = useState(null);
  const [requests, setRequests] = useState([]);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [created, setCreated] = useState(null);
  const [resetDelivery, setResetDelivery] = useState(null);

  const refresh = () => {
    const activeAdmin = currentUser();
    const companyId = activeAdmin?.companyId || "mindcarve-demo";
    const companyUsers = allUsers().filter((user) => (user.companyId || "mindcarve-demo") === companyId);
    setAdmin(activeAdmin);
    setUsers(companyUsers);
    setRequests(passwordResetRequests().filter((request) =>
      request.adminId === activeAdmin?.id && companyUsers.some((user) => user.id === request.userId)
    ));
  };

  useEffect(() => {
    refresh();
  }, []);

  const patch = (id, changes) => {
    const user = users.find((item) => item.id === id);
    if (!user) {
      setFormError("The employee account could not be found.");
      return false;
    }
    const result = saveUserOverride({ ...user, ...changes });
    if (!result.ok) {
      setFormError(result.error);
      return false;
    }
    setUsers((current) => current.map((item) => item.id === id ? { ...item, ...changes } : item));
    return true;
  };

  const add = (event) => {
    event.preventDefault();
    if (admin?.role !== "admin") {
      setFormError("Only a company administrator can create employee accounts.");
      return;
    }
    const email = form.email.trim().toLowerCase();
    const username = (form.username.trim() || email.split("@")[0]).toLowerCase();
    const existingUsers = allUsers();
    if (existingUsers.some((user) => user.email.toLowerCase() === email)) {
      setFormError("That email address already has an account.");
      return;
    }
    if (existingUsers.some((user) => user.username.toLowerCase() === username)) {
      setFormError("That username is already taken.");
      return;
    }

    const newUser = {
      id: `u${Date.now()}`,
      name: form.name.trim(),
      username,
      email,
      phone: form.phone.trim(),
      role: "employee",
      department: form.department,
      designation: form.designation.trim() || "Team Member",
      presence: "offline",
      active: true,
      approved: true,
      password: form.password,
      companyId: admin.companyId || "mindcarve-demo",
      companyName: admin.companyName,
    };
    const result = saveUserOverride(newUser);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setUsers((existing) => [...existing, newUser]);
    setCreated(newUser);
    setOpen(false);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const edit = (event) => {
    event.preventDefault();
    if (admin?.role !== "admin" || !editing) {
      setFormError("Only a company administrator can edit employee accounts.");
      return;
    }

    const email = form.email.trim().toLowerCase();
    const username = (form.username.trim() || email.split("@")[0]).toLowerCase();
    const existingUsers = allUsers().filter((user) => user.id !== editing.id);
    if (existingUsers.some((user) => user.email.toLowerCase() === email)) {
      setFormError("That email address already has an account.");
      return;
    }
    if (existingUsers.some((user) => user.username.toLowerCase() === username)) {
      setFormError("That username is already taken.");
      return;
    }
    if (form.password && form.password.length < 8) {
      setFormError("A new password must be at least 8 characters.");
      return;
    }

    const changes = {
      name: form.name.trim(),
      username,
      email,
      phone: form.phone.trim(),
      department: form.department,
      designation: form.designation.trim() || "Team Member",
    };
    if (form.password) changes.password = form.password;
    if (!patch(editing.id, changes)) return;
    setOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const openEditor = (user) => {
    setEditing(user);
    setForm({
      name: user.name,
      username: user.username,
      email: user.email,
      phone: user.phone || "",
      department: user.department,
      designation: user.designation || "",
      password: "",
    });
    setFormError("");
    setOpen(true);
  };

  const closeEditor = () => {
    setOpen(false);
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const remove = (user) => {
    if (admin?.role !== "admin") {
      setFormError("Only a company administrator can delete employee accounts.");
      return;
    }
    if (!window.confirm(`Delete ${user.name}'s employee account? This cannot be undone.`)) return;
    const result = deleteEmployee(user.id);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setUsers((current) => current.filter((employee) => employee.id !== user.id));
    setRequests((current) => current.filter((request) => request.userId !== user.id));
    setFormError("");
  };

  const approveRequest = (event, request) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    if (typeof password !== "string" || password.length < 8) {
      setFormError("Password must be at least 8 characters.");
      return;
    }
    const result = approvePasswordReset(request.id, password);
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError("");
    setResetDelivery({ user: result.user, adminEmail: result.adminEmail, password });
    refresh();
  };

  const companyEmployees = users.filter((user) => user.role === "employee");
  const list = companyEmployees.filter((user) =>
    `${user.name} ${user.email} ${user.username} ${user.phone || ""} ${user.department} ${user.designation || ""}`.toLowerCase().includes(q.toLowerCase())
  );
  const pendingRequests = requests.filter((request) => request.status === "pending");
  const createdMail = created && `mailto:${created.email}?subject=${encodeURIComponent("Your company account credentials")}&body=${encodeURIComponent(`Hello ${created.name},\n\nYour employee account has been created.\nUsername: ${created.username}\nPassword: ${created.password}\n\nSign in at the company login page.`)}`;
  const employeeResetMail = resetDelivery && `mailto:${resetDelivery.user.email}?subject=${encodeURIComponent("Your password has been updated")}&body=${encodeURIComponent(`Hello ${resetDelivery.user.name},\n\nYour administrator approved your password change.\nYour new password is: ${resetDelivery.password}`)}`;
  const adminResetMail = resetDelivery && `mailto:${resetDelivery.adminEmail}?subject=${encodeURIComponent("Employee password changed")}&body=${encodeURIComponent(`Password updated for ${resetDelivery.user.name} (${resetDelivery.user.email}).\nNew password: ${resetDelivery.password}`)}`;

  return (
    <div>
      <PageHeader
        title="Employee Management"
        subtitle="Create employee accounts for your company and review password change requests."
        action={admin?.role === "admin" ? (
          <button className="btn-primary" onClick={() => { setEditing(null); setForm(EMPTY_FORM); setFormError(""); setOpen(true); }}>
            <Plus size={16} /> Add employee
          </button>
        ) : null}
      />

      {created && (
        <div className="card mb-6 border-brand-primary/30 bg-brand-lavender p-5">
          <h3 className="font-bold text-brand-deep">Employee account created</h3>
          <p className="mt-1 text-sm text-brand-muted">
            {created.name} · {created.email} · username: <b>{created.username}</b> · password: <b>{created.password}</b>
          </p>
          <a className="btn-primary mt-4 inline-flex !py-2" href={createdMail}>
            <Mail size={16} /> Compose credentials email
          </a>
          <p className="mt-2 text-xs text-brand-muted">Email is not sent automatically; this opens your email app with the credentials filled in.</p>
          <button className="mt-3 block text-xs font-semibold text-brand-primary underline" onClick={() => setCreated(null)}>Dismiss</button>
        </div>
      )}

      {resetDelivery && (
        <div className="card mb-6 border-emerald-200 bg-emerald-50 p-5">
          <h3 className="font-bold text-emerald-800">Password change approved</h3>
          <p className="mt-1 text-sm text-emerald-800">
            New password set for {resetDelivery.user.name}. The new password is <b>{resetDelivery.password}</b>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <a className="btn-primary inline-flex !py-2" href={employeeResetMail}><Mail size={16} /> Email employee</a>
            <a className="btn-ghost inline-flex !py-2" href={adminResetMail}><Mail size={16} /> Email admin record</a>
          </div>
          <p className="mt-2 text-xs text-brand-muted">These buttons open email drafts; the frontend demo cannot send mail automatically.</p>
          <button className="mt-3 block text-xs font-semibold text-brand-primary underline" onClick={() => setResetDelivery(null)}>Dismiss</button>
        </div>
      )}

      {pendingRequests.length > 0 && (
        <section className="card mb-6 p-5">
          <h3 className="mb-3 font-bold text-brand-deep">Password change requests ({pendingRequests.length})</h3>
          <div className="space-y-3">
            {pendingRequests.map((request) => (
              <div key={request.id} className="rounded-xl border border-brand-border bg-white p-4">
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <Avatar name={request.name} />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-brand-text">{request.name}</div>
                    <div className="text-xs text-brand-muted">{request.email} · requested {new Date(request.createdAt).toLocaleString()}</div>
                  </div>
                </div>
                <form onSubmit={(event) => approveRequest(event, request)} className="flex flex-wrap items-end gap-3">
                  <Field label="Set new password">
                    <input className="input" type="password" name="password" minLength={8} required autoComplete="new-password" />
                  </Field>
                  <button className="btn-primary !py-2"><Check size={16} /> Approve & change</button>
                </form>
              </div>
            ))}
          </div>
        </section>
      )}

      {formError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>}

      <div className="relative mb-4 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" />
        <input className="input !pl-10" placeholder="Search employees" value={q} onChange={(event) => setQ(event.target.value)} />
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[920px] border-separate border-spacing-0 text-left text-sm">
          <thead className="bg-brand-lavender text-xs uppercase text-brand-muted">
            <tr>
              <th className="sticky left-0 z-20 w-[150px] min-w-[150px] max-w-[150px] border-b border-r border-brand-border/60 bg-brand-lavender p-2 lg:w-auto lg:min-w-[250px] lg:max-w-none lg:p-3">Employee</th>
              <th className="border-b border-brand-border/60 p-3">Phone</th>
              <th className="border-b border-brand-border/60 p-3">Department</th>
              <th className="border-b border-brand-border/60 p-3">Role</th>
              <th className="border-b border-brand-border/60 p-3">Status</th>
              <th className="border-b border-brand-border/60 p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((user) => (
              <tr key={user.id}>
                <td className="sticky left-0 z-10 w-[150px] min-w-[150px] max-w-[150px] border-b border-r border-brand-border/60 bg-white p-2 lg:w-auto lg:min-w-[250px] lg:max-w-none lg:p-3">
                  <div className="flex items-center gap-2 lg:gap-3">
                    <span className="lg:hidden">
                      <Avatar name={user.name} size={24} presence={user.presence === "online" ? "online" : "offline"} />
                    </span>
                    <span className="hidden lg:inline-flex">
                      <Avatar name={user.name} presence={user.presence === "online" ? "online" : "offline"} />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-brand-text lg:overflow-visible lg:text-clip lg:whitespace-nowrap lg:text-sm" title={user.name}>{user.name}</div>
                      <div className="text-xs text-brand-muted" title={`${user.email} · ${user.username}`}>
                        <span className="block truncate lg:hidden">{user.email}</span>
                        <span className="hidden lg:inline">{user.email} · {user.username}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="border-b border-brand-border/60 p-3 text-brand-text">{user.phone || "Not provided"}</td>
                <td className="border-b border-brand-border/60 p-3 text-brand-text">{user.department}</td>
                <td className="border-b border-brand-border/60 p-3 text-brand-text">{user.designation || "Team Member"}</td>
                <td className="border-b border-brand-border/60 p-3">
                  <Badge tone={user.presence === "online" ? "green" : "grey"}>
                    {user.presence === "online" ? "Online" : "Offline"}
                  </Badge>
                </td>
                <td className="border-b border-brand-border/60 p-3 text-right">
                  {admin?.role === "admin" && (
                    <div className="flex justify-end gap-2 whitespace-nowrap">
                      <button className="btn-ghost !px-3 !py-1.5 !text-xs" onClick={() => openEditor(user)}>
                        <Pencil size={14} /> Edit
                      </button>
                      <button className="btn-ghost !px-3 !py-1.5 !text-xs text-red-700 hover:bg-red-50" onClick={() => remove(user)}>
                        <Trash2 size={14} /> Delete
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
            {list.length === 0 && (
              <tr><td className="p-6 text-center text-sm text-brand-muted" colSpan={6}>No employees found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={open} onClose={closeEditor} title={editing ? "Edit employee" : "Add employee"}>
        <form onSubmit={editing ? edit : add} className="space-y-4">
          {formError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{formError}</p>}
          <Field label="Full name">
            <input className="input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Username">
              <input className="input" placeholder="Generated from email if empty" value={form.username} onChange={(event) => setForm({ ...form, username: event.target.value })} />
            </Field>
            <Field label="Department">
              <select className="input" value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}>
                {["Management", "Design", "Development", "Content", "Marketing", "HR"].map((department) => <option key={department}>{department}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Role / job title">
            <input className="input" value={form.designation} onChange={(event) => setForm({ ...form, designation: event.target.value })} placeholder="e.g. Product Designer" />
          </Field>
          <Field label="Work email">
            <input className="input" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </Field>
          <Field label="Phone number">
            <input className="input" type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required={!editing} />
          </Field>
          <Field label={editing ? "Set a new password (optional)" : "Temporary password"}>
            <input className="input" type="password" minLength={8} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} autoComplete="new-password" required={!editing} placeholder={editing ? "Leave blank to keep the current password" : ""} />
          </Field>
          {!editing && <p className="text-xs text-brand-muted">The employee can log in with the email/username and password you set. You will be prompted to compose an email with these credentials.</p>}
          <button className="btn-primary w-full">{editing ? "Save employee changes" : "Create employee account"}</button>
        </form>
      </Modal>
    </div>
  );
}
