import { PageHeader } from "@/components/ui";
import NotificationList from "@/components/features/NotificationList";

export default function Page() {
  return (
    <>
      <PageHeader title="Notifications" subtitle="Alerts and notification management." />
      <NotificationList showSettings />
    </>
  );
}
