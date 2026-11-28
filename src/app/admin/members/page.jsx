import { PageHeader } from "@/components/ui";
import MembersGrid from "@/components/features/MembersGrid";

export default function Page() {
  return (
    <>
      <PageHeader title="All Members" subtitle="Everyone in MindCarve, including pending accounts." />
      <MembersGrid dmHref="/admin/messages" showAll />
    </>
  );
}
