import { requireStaff } from "@/lib/auth/session";
import { TemplateForm } from "@/features/admin/templates/template-form";

export default async function AdminNewTemplatePage() {
  await requireStaff();
  return <TemplateForm template={null} />;
}
