import { PageHeader } from "@/components/ui";
import MyChannels from "@/components/employee/MyChannels";

export default function Page() {
  return (
    <>
      <PageHeader title="My Channels" subtitle="Channels you have been added to." />
      <MyChannels />
    </>
  );
}
