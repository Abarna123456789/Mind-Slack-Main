import { PageHeader } from "@/components/ui";
import MyProfile from "@/components/employee/MyProfile";

export default function Page() {
  return (
    <>
      <PageHeader title="My Profile" subtitle="Manage your personal information." />
      <MyProfile />
    </>
  );
}
