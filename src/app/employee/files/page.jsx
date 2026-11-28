import { PageHeader } from "@/components/ui";
import FilesView from "@/components/features/FilesView";

export default function Page() {
  return (
    <>
      <PageHeader title="Files, Links & Media" subtitle="Everything shared in your channels." />
      <FilesView canManage={false} />
    </>
  );
}
