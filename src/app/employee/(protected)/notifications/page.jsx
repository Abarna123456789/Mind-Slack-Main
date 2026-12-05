import { PageHeader } from "@/components/ui";
import NotificationList from "@/components/features/NotificationList";

export default function Page() {
  return (
    <>
      <PageHeader title="Notifications" subtitle="Mentions, tasks and reminders." />
      <NotificationList />
    </>
  );
}
