import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import { getTemplateWithChildrenById } from "@/lib/queries/admin/templates";
import { TemplateForm } from "@/features/admin/templates/template-form";

export default async function AdminEditTemplatePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaff();
  const { id } = await params;
  const template = await getTemplateWithChildrenById(id);
  if (!template) notFound();
  return <TemplateForm template={template} />;
}
