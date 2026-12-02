import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import {
  getEventWithChildrenById,
  listEventCategories,
  listPartners,
} from "@/lib/queries/admin/content";
import { EventForm } from "@/features/admin/events/event-form";

export default async function AdminEditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaff();
  const { id } = await params;
  const [event, categories, partners] = await Promise.all([
    getEventWithChildrenById(id),
    listEventCategories(),
    listPartners(),
  ]);
  if (!event) notFound();
  return <EventForm event={event} categories={categories} partners={partners} />;
}
