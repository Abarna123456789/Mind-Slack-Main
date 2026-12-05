import { PageHeader } from "@/components/ui";
import FilesView from "@/components/features/FilesView";

export default function Page() {
  return (
    <>
      <PageHeader title="File Management" subtitle="All files, links and media shared across the company." />
      <FilesView canManage />
    </>
  );
}
