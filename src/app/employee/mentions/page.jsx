import { PageHeader } from "@/components/ui";
import Mentions from "@/components/employee/Mentions";

export default function Page() {
  return (
    <>
      <PageHeader title="Username & Mentions" subtitle="See where colleagues have mentioned you." />
      <Mentions />
    </>
  );
}
