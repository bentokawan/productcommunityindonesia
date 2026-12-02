import "server-only";
import { createServerAuthClient } from "@/lib/supabase/server-auth";
import { summarizeDashboard } from "@/lib/queries/admin/dashboard-summary";

export async function getDashboardData() {
  const supabase = await createServerAuthClient();

  const [eventsRes, templatesRes, slidesRes, activitiesRes, groupsRes] =
    await Promise.all([
      supabase
        .from("events")
        .select("id, title, edition_label, starts_at, is_published, poster_path")
        .order("starts_at", { ascending: false }),
      supabase.from("templates").select("id, is_published"),
      supabase.from("hero_slides").select("id, alt, caption, is_published"),
      supabase.from("activities").select("id, is_published"),
      supabase.from("community_groups").select("id, is_published"),
    ]);

  const queryErrors = [
    eventsRes.error,
    templatesRes.error,
    slidesRes.error,
    activitiesRes.error,
    groupsRes.error,
  ].filter(Boolean);

  if (queryErrors.length > 0) {
    throw new Error(
      `Gagal memuat ringkasan dashboard: ${queryErrors.map((e) => e!.message).join("; ")}`,
    );
  }

  return summarizeDashboard({
    events: eventsRes.data ?? [],
    templates: templatesRes.data ?? [],
    slides: slidesRes.data ?? [],
    activities: activitiesRes.data ?? [],
    groups: groupsRes.data ?? [],
  });
}
