import { requireStaff } from "@/lib/auth/session";
import { listTemplateBundles } from "@/lib/queries/admin/templates";
import { BundleManager } from "@/features/admin/templates/bundle-manager";

export default async function AdminTemplateBundlesPage() {
  await requireStaff();
  const rows = await listTemplateBundles();
  return <BundleManager initialRows={rows} />;
}
