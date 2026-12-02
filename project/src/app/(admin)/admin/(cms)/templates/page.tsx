import { requireStaff } from "@/lib/auth/session";
import { listTemplates } from "@/lib/queries/admin/templates";
import { TemplatesManager } from "@/features/admin/templates/templates-manager";

export default async function AdminTemplatesPage() {
  await requireStaff();
  const rows = await listTemplates();
  return <TemplatesManager initialRows={rows} />;
}
