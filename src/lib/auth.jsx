"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DEMO_USERS } from "./data";

const SESSION_KEY = "mc_session";
const REG_KEY = "mc_registered";
const RESET_REQUESTS_KEY = "mc_password_reset_requests";
const API_USER_KEY = "mc_api_user";
const API_TOKEN_KEY = "mc_api_access_token";

export const homeFor = (role) => (role === "employee" ? "/employee/chats" : "/admin/chats");

export function allUsers() {
  try {
    const extra = JSON.parse(localStorage.getItem(REG_KEY) || "[]");
    const byId = new Map(DEMO_USERS.map((u) => [u.id, u]));
    extra.forEach((u) => byId.set(u.id, u));
    return Array.from(byId.values()).filter((user) => !user.deleted);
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
    return { ok: true };
  } catch {
    return { ok: false, error: "Unable to save account changes in this browser. Check storage and try again." };
  }
}

export function deleteEmployee(id) {
  const employee = allUsers().find((user) => user.id === id);
  if (!employee || employee.role !== "employee") {
    return { ok: false, error: "The employee account could not be found." };
  }

  try {
    const extra = JSON.parse(localStorage.getItem(REG_KEY) || "[]");
    const remaining = extra.filter((user) => user.id !== id);
    remaining.push({ id, deleted: true });
    localStorage.setItem(REG_KEY, JSON.stringify(remaining));
    return { ok: true };
  } catch {
    return { ok: false, error: "Unable to delete the employee from this browser. Check storage and try again." };
  }
}

export function login(identifier, password) {
  const id = identifier.trim().toLowerCase();
  const user = allUsers().find((u) => u.email.toLowerCase() === id || u.username.toLowerCase() === id);
  if (!user || user.password !== password) return { ok: false, error: "Invalid email/username or password." };
  if (!user.active) return { ok: false, error: "This account has been deactivated. Contact your administrator." };
  localStorage.removeItem(API_USER_KEY);
  sessionStorage.removeItem(API_TOKEN_KEY);
  localStorage.setItem(SESSION_KEY, user.id);
  return { ok: true, user };
}

export function loginWithApiUser(apiUser, accessToken) {
  const roles = ["admin", "manager", "employee"];
  if (
    !apiUser ||
    apiUser.id == null ||
    !apiUser.email ||
    !roles.includes(apiUser.role) ||
    typeof accessToken !== "string" ||
    !accessToken
  ) {
    return { ok: false, error: "The login service returned incomplete account details." };
  }

  const user = {
    id: String(apiUser.id),
    name: apiUser.name || apiUser.email,
    username: apiUser.username || apiUser.email,
    email: apiUser.email,
    phone: apiUser.phone,
    role: apiUser.role,
    department: apiUser.department || (apiUser.role === "admin" ? "Management" : "Development"),
    designation: apiUser.designation || (apiUser.role === "admin" ? "Administrator" : "Employee"),
    presence: "online",
    active: true,
    approved: true,
    companyId: String(apiUser.company_id || apiUser.id),
    companyName: apiUser.workspace_name || "MindCarve",
  };

  try {
    localStorage.setItem(API_USER_KEY, JSON.stringify(user));
    sessionStorage.setItem(API_TOKEN_KEY, accessToken);
    localStorage.setItem(SESSION_KEY, user.id);
    return { ok: true, user };
  } catch {
    return { ok: false, error: "Unable to save your login session in this browser." };
  }
}

export function register(data) {
  const users = allUsers();
  if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) return { ok: false, error: "Email is already registered." };
  if (users.some((u) => u.username.toLowerCase() === data.username.toLowerCase())) return { ok: false, error: "Username is already taken." };
  const extra = JSON.parse(localStorage.getItem(REG_KEY) || "[]");
  const id = `u${Date.now()}`;
  extra.push({
    id,
    name: data.name,
    username: data.username,
    email: data.email,
    role: "admin",
    department: data.department,
    designation: "Administrator",
    presence: "offline",
    active: true,
    approved: true,
    password: data.password,
    companyId: id,
    companyName: data.workspace,
  });
  localStorage.setItem(REG_KEY, JSON.stringify(extra));
  return { ok: true };
}

export function passwordResetRequests() {
  const saved = localStorage.getItem(RESET_REQUESTS_KEY);
  return saved ? JSON.parse(saved) : [];
}

export function requestPasswordReset(email) {
  const user = allUsers().find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.role !== "employee") {
    return { ok: false, error: "No employee account was found for that email address." };
  }

  const users = allUsers();
  const companyId = user.companyId || "mindcarve-demo";
  const admin = users.find((u) => u.role === "admin" && (u.companyId || "mindcarve-demo") === companyId);
  if (!admin) return { ok: false, error: "No administrator is assigned to this employee account." };

  const requests = passwordResetRequests();
  const pendingRequest = requests.find((request) => request.userId === user.id && request.status === "pending");
  if (pendingRequest) return { ok: true, request: pendingRequest, admin };

  const request = {
    id: `pr${Date.now()}`,
    userId: user.id,
    name: user.name,
    email: user.email,
    adminId: admin.id,
    adminEmail: admin.email,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(RESET_REQUESTS_KEY, JSON.stringify([...requests, request]));
  return { ok: true, request, admin };
}

export function approvePasswordReset(requestId, password) {
  if (password.length < 8) return { ok: false, error: "Password must be at least 8 characters." };
  const requests = passwordResetRequests();
  const request = requests.find((item) => item.id === requestId && item.status === "pending");
  if (!request) return { ok: false, error: "This password request is no longer pending." };
  const user = allUsers().find((item) => item.id === request.userId);
  if (!user) return { ok: false, error: "The employee account could not be found." };

  const saved = saveUserOverride({ ...user, password });
  if (!saved.ok) return saved;
  localStorage.setItem(
    RESET_REQUESTS_KEY,
    JSON.stringify(requests.map((item) => item.id === requestId ? { ...item, status: "approved", resolvedAt: new Date().toISOString() } : item))
  );
  return { ok: true, user, adminEmail: request.adminEmail };
}

export async function logout() {
  const accessToken = sessionStorage.getItem(API_TOKEN_KEY);
  if (accessToken) {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      });
      const responseText = await response.text();
      let data = {};
      if (responseText) {
        try {
          data = JSON.parse(responseText);
        } catch {
          const isHtml =
            response.headers.get("content-type")?.includes("text/html") ||
            responseText.trimStart().toLowerCase().startsWith("<!doctype html");
          data = {
            message: isHtml
              ? `The authentication service returned a web page (${response.status}). Check the API route configuration.`
              : responseText,
          };
        }
      }

      if (response.status !== 204) {
        if (!response.ok) {
          return { ok: false, error: data.message || `Logout failed (${response.status}).` };
        }
      }
    } catch (error) {
      return {
        ok: false,
        error: error instanceof Error ? error.message : "Could not connect to the logout service.",
      };
    }
  }

  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(API_USER_KEY);
  sessionStorage.removeItem(API_TOKEN_KEY);
  return { ok: true };
}

export function currentUser() {
  try {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    const apiUser = JSON.parse(localStorage.getItem(API_USER_KEY) || "null");
    if (apiUser?.id === id) return apiUser;
    return allUsers().find((u) => u.id === id) ?? null;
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
      router.replace("/api/login");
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
