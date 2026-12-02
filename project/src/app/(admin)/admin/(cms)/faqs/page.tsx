import { requireStaff } from "@/lib/auth/session";
import { listFaqs } from "@/lib/queries/admin/faqs";
import { listEvents } from "@/lib/queries/admin/content";
import { listTemplates } from "@/lib/queries/admin/templates";
import { FaqManager } from "@/features/admin/faqs/faq-manager";

export default async function AdminFaqsPage() {
  await requireStaff();
  const [rows, events, templates] = await Promise.all([
    listFaqs(),
    listEvents(),
    listTemplates(),
  ]);

  const eventOptions = events.map((e) => ({
    id: e.id,
    label: `${e.edition_label} · ${e.title}`,
  }));
  const templateOptions = templates.map((t) => ({
    id: t.id,
    label: t.title,
  }));

  return (
    <FaqManager
      initialRows={rows}
      eventOptions={eventOptions}
      templateOptions={templateOptions}
    />
  );
}
