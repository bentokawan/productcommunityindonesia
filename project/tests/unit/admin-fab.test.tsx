import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdminFab } from "@/features/admin/ui/admin-fab";
import { TableToolbar } from "@/features/admin/ui/table-toolbar";

describe("AdminFab", () => {
  it("renders actions with aria-label, md:hidden, and numeric badge only when > 0", () => {
    const html = renderToStaticMarkup(
      <AdminFab
        actions={[
          { label: "Tambah Kegiatan", icon: "add", onClick: () => {} },
          { label: "Filter", icon: "filter", badge: 2, onClick: () => {} },
        ]}
      />,
    );
    expect(html).toContain('aria-label="Tambah Kegiatan"');
    expect(html).toContain('aria-label="Filter"');
    expect(html).toContain("md:hidden");
    expect(html).toContain(">2<");
  });

  it("omits badge when badge is 0", () => {
    const html = renderToStaticMarkup(
      <AdminFab
        actions={[
          { label: "Filter", icon: "filter", badge: 0, onClick: () => {} },
        ]}
      />,
    );
    expect(html).not.toContain(">0<");
  });
});

describe("TableToolbar mobile FAB & desktop button", () => {
  it("hides desktop add button on mobile with hidden md:inline-flex", () => {
    const html = renderToStaticMarkup(
      <TableToolbar addLabel="Tambah Kegiatan" addHref="/admin/activities" />,
    );
    expect(html).toMatch(/class="[^"]*\bhidden\b[^"]*\bmd:inline-flex\b/);
    expect(html).toContain('aria-label="Tambah Kegiatan"');
  });
});
