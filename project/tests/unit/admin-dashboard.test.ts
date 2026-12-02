import { describe, expect, it } from "vitest";
import { summarizeDashboard } from "@/lib/queries/admin/dashboard-summary";

describe("summarizeDashboard", () => {
  const now = new Date("2026-12-02T10:00:00.000Z");

  it("counts upcoming published events, inactive items across 5 tables, and omits recentLogs", () => {
    const result = summarizeDashboard(
      {
        events: [
          {
            id: "e1",
            title: "Future Published",
            edition_label: "#10",
            starts_at: "2026-12-10T12:00:00.000Z",
            is_published: true,
            poster_path: "events/p1.png",
          },
          {
            id: "e2",
            title: "Future Draft",
            edition_label: "#11",
            starts_at: "2026-12-15T12:00:00.000Z",
            is_published: false,
            poster_path: "events/p2.png",
          },
          {
            id: "e3",
            title: "Past Published",
            edition_label: "#9",
            starts_at: "2026-11-01T12:00:00.000Z",
            is_published: true,
            poster_path: "placeholders/p3.png",
          },
        ],
        templates: [
          { id: "t1", is_published: true },
          { id: "t2", is_published: false },
        ],
        slides: [
          { id: "s1", alt: "", caption: "Slide 1", is_published: false },
        ],
        activities: [
          { id: "a1", is_published: true },
          { id: "a2", is_published: false },
        ],
        groups: [{ id: "g1", is_published: false }],
      },
      now,
    );

    expect(result.metrics).toEqual({
      upcomingEvents: 1,
      publishedEvents: 2,
      publishedTemplates: 1,
      inactiveItems: 5,
    });
    expect(result.nextWebinar?.id).toBe("e1");
    expect(result.inactiveHref).toBe("/admin/hero");
    expect(result.incompleteItems).toHaveLength(2);
    expect("recentLogs" in result).toBe(false);
  });
});
