---
title: "MindCarve Connect — Role & Module Guide"
subtitle: "Internal Communication & Team Collaboration Platform · MindCarve Communication"
---

# 1. Project Overview

MindCarve Connect is a web-based internal platform that replaces WhatsApp for day-to-day company communication. It brings messaging, channels, file sharing, task management, notifications and a brainstorm space into one workspace, with separate experiences for **Admin** (including Manager / Team Lead) and **Employee**.

| Item | Detail |
|---|---|
| Application type | Web-based software |
| Frontend | Next.js 14 (App Router) + React (JSX) + TypeScript |
| Styling | Tailwind CSS, Lucide Icons |
| Typography | Outfit, system-ui, -apple-system, "Segoe UI", sans-serif |
| Colours | White #FFFFFF · Black #000000 · Yellow #FFC107 · Light Grey #F5F5F5 |
| Proposed backend | Separated Laravel backend (built separately) |
| First delivery | Frontend only UI (Login -> Admin / Employee dashboards with demo data) |

# 2. User Types — What Each Role Can Do

## 2.1 Admin

Full control of the company workspace.

- Complete company dashboard (employees, channels, tasks, critical alerts, activity).
- Employee management: approve or reject registrations, add employees, change roles, activate or deactivate accounts.
- Role and permission management.
- Create channels (department, project, announcement) and allocate employees to one or many channels.
- Post company announcements.
- Create, assign and monitor tasks; manage critical tasks.
- Manage notifications and notification settings.
- Manage the Brainstorm Space (change idea status: New, Under Review, Approved, In Progress, Rejected).
- File management (view, download, delete shared files).
- Reports and activity log; application settings.

## 2.2 Manager / Team Lead

- Access assigned teams and channels.
- Communicate with team members (direct, group, channel).
- Assign tasks if authorised.
- Monitor team task progress.
- Participate in brainstorming.

In this frontend, Manager uses the Admin layout; the permission matrix in *Roles & Permissions* controls what a Manager is allowed to do once the backend is connected.

## 2.3 Employee

- Login and personal dashboard.
- View permitted company members.
- Access assigned channels; read admin announcements.
- Direct and group messaging; share files, links and media.
- Mention colleagues with @username.
- View and update the status of assigned tasks; see critical tasks.
- Receive notifications.
- Participate in brainstorming (share ideas, vote).
- Manage personal profile and settings.

# 3. Authentication Pages

| Page | Route | Features |
|---|---|---|
| Login | `/login` | Email or username, password visibility toggle, validation, forgot-password link, role-based redirect, demo account buttons |
| Register | `/register` | Name, username, email, department, password and confirm password with validation; account is created as *pending* until an admin approves it |
| Forgot password | `/forgot-password` | Email validation and confirmation screen |

**Role-based redirection:** Admin and Manager go to `/admin/dashboard`; Employee goes to `/employee/dashboard`. An employee who opens an admin URL is redirected back to their own dashboard (and vice versa).

**Demo accounts (frontend only):**

| Role | Email | Password |
|---|---|---|
| Admin | admin@mindcarve.com | admin123 |
| Manager | manager@mindcarve.com | manager123 |
| Employee | employee@mindcarve.com | employee123 |

# 4. Admin Modules (16)

| # | Module | Route |
|---|---|---|
| 1 | Admin Dashboard | `/admin/dashboard` |
| 2 | Employee Management | `/admin/employees` |
| 3 | Role & Permission Management | `/admin/roles` |
| 4 | All Members | `/admin/members` |
| 5 | Admin Channel (announcements) | `/admin/announcements` |
| 6 | Channel Management | `/admin/channels` |
| 7 | Multiple Channel Allocation | `/admin/allocation` |
| 8 | Group Chat | `/admin/group-chat` |
| 9 | Direct Messages | `/admin/messages` |
| 10 | Task Management | `/admin/tasks` |
| 11 | Critical Tasks | `/admin/critical-tasks` |
| 12 | Notifications | `/admin/notifications` |
| 13 | Brainstorm Space | `/admin/brainstorm` |
| 14 | File Management | `/admin/files` |
| 15 | Reports & Activity | `/admin/reports` |
| 16 | Settings | `/admin/settings` |

# 5. Employee Modules (14)

| # | Module | Route |
|---|---|---|
| 1 | Employee Dashboard | `/employee/dashboard` |
| 2 | All Members | `/employee/members` |
| 3 | My Channels | `/employee/channels` |
| 4 | Admin Announcements (read-only) | `/employee/announcements` |
| 5 | Group Chat | `/employee/group-chat` |
| 6 | Direct Messages | `/employee/messages` |
| 7 | Username & Mentions | `/employee/mentions` |
| 8 | File, Link and Media Sharing | `/employee/files` |
| 9 | Assigned Tasks | `/employee/tasks` |
| 10 | Critical Tasks | `/employee/critical-tasks` |
| 11 | Notifications | `/employee/notifications` |
| 12 | Brainstorm Space | `/employee/brainstorm` |
| 13 | My Profile | `/employee/profile` |
| 14 | Settings | `/employee/settings` |

# 6. Feature Summary

## 6.1 Real-time chat (UI ready, live delivery in backend phase)

One-to-one, group and channel messaging; typing indicator; online / away / offline presence; read receipts; replies; edit and delete; emoji reactions; @mentions (highlighted); file, image, video and link sharing; message search; unread counts.

## 6.2 Channel management

Department, project and announcement channels; descriptions and member lists; allocate employees to multiple channels in one table; posting permission (announcement channels are read-only for employees).

## 6.3 Task management

Create and assign tasks with deadline, priority and description; board and list views; statuses: **To Do, In Progress, Under Review, Completed, On Hold**; progress bar; comment and attachment counters; overdue alerts.

## 6.4 Critical tasks

Urgent and high-priority view; red "Overdue" labels and banner; assigned employee shown on each card; progress tracking.

## 6.5 Notifications

In-app list with unread counts; types: mention, task assignment, critical task, deadline reminder, chat, inactive-user reminder; mark all as read; admin notification settings (browser push, mentions, tasks, critical, inactive reminders).

## 6.6 Brainstorm Space

Idea creation with description, category and tags; voting; comment counters; admin approval and progress tracking.

# 7. Design Requirements

- Premium, professional SaaS interface with a minimal white background.
- Black sidebar navigation and typography; yellow accent highlights (active menu, buttons, badges, progress).
- Separate Admin and Employee layouts and navigation.
- Responsive for desktop, tablet and mobile (sidebar becomes a slide-in drawer on small screens).
- Consistent buttons, cards, forms and modals built from reusable components.

# 8. Frontend Project Structure

```text
src/
  app/
    login/ register/ forgot-password/     Authentication pages
    admin/    (layout + 16 pages)         Admin area
    employee/ (layout + 14 pages)         Employee area
  components/
    admin/        AdminLayout, AdminDashboard, EmployeeManagement,
                  RolesPermissions, ChannelManagement, ChannelAllocation,
                  ReportsActivity, AdminSettings
    employee/     EmployeeLayout, EmployeeDashboard, MyChannels, Mentions,
                  MyProfile, EmployeeSettings
    features/     ChatView, TaskBoard, NotificationList, BrainstormBoard,
                  MembersGrid, FilesView   (shared, permission-driven)
    layout/       Shell (sidebar, top bar, mobile drawer)
    auth/         AuthShell
    ui/           Logo, Avatar, Badge, Modal, StatCard, ProgressBar, Toggle...
  lib/            types.ts, data.ts (demo data), auth.jsx (demo login/redirect)
```

# 9. Development Phases

| Phase | Scope | Status |
|---|---|---|
| 1 | Requirement analysis and UI/UX design | Done |
| 2 | Login and registration frontend | Done |
| 3 | Admin dashboard | Done |
| 4 | Employee dashboard | Done |
| 5 | Chat, channels and messaging frontend | Done |
| 6 | Task management and critical tasks | Done |
| 7 | Notifications and brainstorm space | Done |
| 8 | Responsive testing and frontend completion | Build verified; manual device testing pending |
| 9 | Backend and database development | Next |
| 10 | Real-time integration, security testing and deployment | Next |

**Estimated timeline:** frontend 3–4 weeks, backend 3–4 weeks, integration and deployment 1–2 weeks. Total 8–10 weeks.

# 10. Backend Separation Note

This folder contains **only the frontend UI** (Login, Register, Forgot Password, Admin Dashboard & modules, and Employee Dashboard & modules). No backend or API integration code is included here; backend APIs will be built and connected separately using **Laravel**.

# 11. Acceptance Criteria Checklist

- [x] Admin and Employee dashboards are separate.
- [x] Login and registration screens are available.
- [x] All agreed modules have their respective pages.
- [x] Navigation works across all pages.
- [x] Colour palette and Outfit typography are applied.
- [x] Pages are responsive.
- [x] Components are reusable and maintainable.
- [x] Frontend demo interactions work.
- [ ] Backend functionality tested separately before production release.
