import { PageHeader } from "@/components/ui";
import EmployeeSettings from "@/app/employee/EmployeeSettings";

export default function Page() {
  return (
    <>
      <PageHeader title="Settings" subtitle="Notifications and security." />
      <EmployeeSettings />
    </>
  );
}
