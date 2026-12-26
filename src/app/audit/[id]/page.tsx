import { AuditWorkbench } from "@/components/AuditWorkbench";

export default async function AuditDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AuditWorkbench auditId={id} />;
}
