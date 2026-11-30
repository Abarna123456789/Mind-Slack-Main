"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DEMO_USERS } from "./data";

const SESSION_KEY = "mc_session";
const REG_KEY = "mc_registered";

export const homeFor = (role) => (role === "employee" ? "/employee/chats" : "/admin/chats");

export function allUsers() {
  try {
    const extra = JSON.parse(localStorage.getItem(REG_KEY) || "[]");
    const byId = new Map(DEMO_USERS.map((u) => [u.id, u]));
    extra.forEach((u) => byId.set(u.id, u));
    return Array.from(byId.values());
  } catch {
    return DEMO_USERS;
  }
}

export function saveUserOverride(user) {
  try {
    const extra = JSON.parse(localStorage.getItem(REG_KEY) || "[]");
    const idx = extra.findIndex((u) => u.id === user.id);
    if (idx >= 0) extra[idx] = user;
    else extra.push(user);
    localStorage.setItem(REG_KEY, JSON.stringify(extra));
  } catch {}
}

export function login(identifier, password) {
  const id = identifier.trim().toLowerCase();
  const user = allUsers().find((u) => u.email.toLowerCase() === id || u.username.toLowerCase() === id);
  if (!user || user.password !== password) return { ok: false, error: "Invalid email/username or password." };
  if (!user.approved) return { ok: false, error: "Your account is awaiting admin approval." };
  localStorage.setItem(SESSION_KEY, user.id);
  return { ok: true, user };
}

/**
 * Self-registration is only offered for admin accounts. Employees are created
 * by an admin from "Employees & Approvals". New admins still need approval
 * from an existing admin before they can log in.
 */
export function register(data) {
  const users = allUsers();
  if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) return { ok: false, error: "Email is already registered." };
  if (users.some((u) => u.username.toLowerCase() === data.username.toLowerCase())) return { ok: false, error: "Username is already taken." };
  const extra = JSON.parse(localStorage.getItem(REG_KEY) || "[]");
  extra.push({
    id: `u${Date.now()}`,
    name: data.name,
    username: data.username,
    email: data.email,
    role: "admin",
    department: data.department,
    designation: "Administrator",
    presence: "offline",
    active: true,
    approved: false,
    password: data.password,
  });
  localStorage.setItem(REG_KEY, JSON.stringify(extra));
  return { ok: true };
}

export function logout() {
  localStorage.removeItem(SESSION_KEY);
}

export function currentUser() {
  try {
    const id = localStorage.getItem(SESSION_KEY);
    return id ? allUsers().find((u) => u.id === id) ?? null : null;
  } catch {
    return null;
  }
}

/** Guards a layout: redirects to /login or to the right workspace for the role. */
export function useGuard(area) {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const u = currentUser();
    if (!u) {
      router.replace("/login");
      return;
    }
    const isAdminSide = u.role === "admin" || u.role === "manager";
    if ((area === "admin" && !isAdminSide) || (area === "employee" && isAdminSide)) {
      router.replace(homeFor(u.role));
      return;
    }
    setUser(u);
  }, [area, router]);

  return user;
}

export function useCurrentUser() {
  const [user, setUser] = useState(null);
  useEffect(() => setUser(currentUser()), []);
  return user;
}
