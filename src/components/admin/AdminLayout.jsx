"use client";

import {
  BarChart3,
  Bell,
  Briefcase,
  FolderKanban,
  FolderOpen,
  Hash,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  MessageSquare,
  Network,
  Phone,
  Settings,
  ShieldCheck,
  Siren,
  UserCog,
  Users,
} from "lucide-react";
import { Shell } from "@/components/layout/Shell";
import { useGuard } from "@/lib/auth";

export const ADMIN_RAIL = [
  { id: "chats", href: "/admin/chats", label: "Chats", icon: MessageSquare, match: ["/messages", "/announcements"] },
  { id: "projects", href: "/admin/project-channels", label: "Projects", icon: FolderKanban },
  { id: "activity", href: "/admin/notifications", label: "Activity", icon: Bell },
  { id: "calls", href: "/admin/calls", label: "Calls", icon: Phone },
  { id: "files", href: "/admin/files", label: "Files", icon: FolderOpen },
  { id: "settings", href: "/admin/settings", label: "Settings", icon: Settings },
];

export const ADMIN_WORKSPACE_MENU = [
  { href: "/admin/employees", label: "Employees & Password Requests", icon: UserCog },
  { href: "/admin/roles", label: "Roles & Permissions", icon: ShieldCheck },
  { href: "/admin/channels", label: "Channels & Groups", icon: Hash },
  { href: "/admin/allocation", label: "Channel Allocation", icon: Network },
  { href: "/admin/members", label: "Employee Directory", icon: Users },
  { href: "/admin/tasks", label: "Task Management", icon: ListChecks },
  { href: "/admin/critical-tasks", label: "Critical Alerts", icon: Siren },
  { href: "/admin/brainstorm", label: "Brainstorm Space", icon: Lightbulb },
  { href: "/admin/reports", label: "Reports & Activity", icon: BarChart3 },
  { href: "/admin/dashboard", label: "Workspace Overview", icon: LayoutDashboard },
];

export default function AdminLayout({ children }) {
  const user = useGuard("admin");
  if (!user) {
    return (
      <div className="grid h-screen place-items-center bg-brand-bg text-sm text-brand-primary">
        <Briefcase className="animate-pulse" />
      </div>
    );
  }
  return (
    <Shell
      user={user}
      rail={ADMIN_RAIL}
      workspaceMenu={ADMIN_WORKSPACE_MENU}
      area="Admin"
      chatsHref="/admin/chats"
      profileHref="/admin/settings"
    >
      {children}
    </Shell>
  );
}
