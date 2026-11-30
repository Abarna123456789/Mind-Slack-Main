"use client";

import {
  AtSign,
  Bell,
  Briefcase,
  FolderKanban,
  FolderOpen,
  Hash,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  MessageSquare,
  Phone,
  Settings,
  Siren,
  Users,
} from "lucide-react";
import { Shell } from "@/components/layout/Shell";
import { useGuard } from "@/lib/auth";

export const EMPLOYEE_RAIL = [
  { id: "chats", href: "/employee/chats", label: "Chats", icon: MessageSquare, match: ["/messages", "/announcements"] },
  { id: "projects", href: "/employee/project-channels", label: "Projects", icon: FolderKanban },
  { id: "activity", href: "/employee/notifications", label: "Activity", icon: Bell },
  { id: "calls", href: "/employee/calls", label: "Calls", icon: Phone },
  { id: "files", href: "/employee/files", label: "Files", icon: FolderOpen },
  { id: "settings", href: "/employee/settings", label: "Settings", icon: Settings },
];

export const EMPLOYEE_WORKSPACE_MENU = [
  { href: "/employee/members", label: "Employee Directory", icon: Users },
  { href: "/employee/channels", label: "My Channels", icon: Hash },
  { href: "/employee/mentions", label: "Mentions (@)", icon: AtSign },
  { href: "/employee/tasks", label: "Assigned Tasks", icon: ListChecks },
  { href: "/employee/critical-tasks", label: "Critical Alerts", icon: Siren },
  { href: "/employee/brainstorm", label: "Brainstorm Space", icon: Lightbulb },
  { href: "/employee/dashboard", label: "Workspace Overview", icon: LayoutDashboard },
];

export default function EmployeeLayout({ children }) {
  const user = useGuard("employee");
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
      rail={EMPLOYEE_RAIL}
      workspaceMenu={EMPLOYEE_WORKSPACE_MENU}
      area="Employee"
      chatsHref="/employee/chats"
      profileHref="/employee/profile"
    >
      {children}
    </Shell>
  );
}
