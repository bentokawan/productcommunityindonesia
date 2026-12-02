import { requireStaff } from "@/lib/auth/session";
import { listEventCategories, listPartners } from "@/lib/queries/admin/content";
import { EventForm } from "@/features/admin/events/event-form";

export default async function AdminNewEventPage() {
  await requireStaff();
  const [categories, partners] = await Promise.all([
    listEventCategories(),
    listPartners(),
  ]);
  return <EventForm event={null} categories={categories} partners={partners} />;
}
