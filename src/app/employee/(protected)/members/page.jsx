import { PageHeader } from "@/components/ui";
import MembersGrid from "@/components/features/MembersGrid";

export default function Page() {
  return (
    <>
      <PageHeader title="All Members" subtitle="Company members you can message." />
      <MembersGrid dmHref="/employee/messages" />
    </>
  );
}
