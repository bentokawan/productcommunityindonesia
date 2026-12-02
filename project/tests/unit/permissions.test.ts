import { describe, expect, it } from "vitest";
import { can } from "@/lib/auth/permissions";
import { filterNavGroups, resolveNavMeta } from "@/features/admin/shell/nav";

describe("RBAC permissions matrix", () => {
  it("allows editor to manage content modules but not admin-only modules", () => {
    expect(can("editor", "faqs", "create")).toBe(true);
    expect(can("editor", "events", "publish")).toBe(true);
    expect(can("editor", "events", "reorder")).toBe(false);
    expect(can("editor", "templates", "update")).toBe(true);
    expect(can("editor", "template_bundles", "delete")).toBe(true);
    expect(can("editor", "event_categories", "read")).toBe(false);
    expect(can("editor", "settings", "read")).toBe(false);
    expect(can("editor", "settings", "update")).toBe(false);
    expect(can("editor", "users", "read")).toBe(false);
    expect(can("editor", "audit_log", "read")).toBe(false);
    expect(can("editor", "account", "update")).toBe(true);
  });

  it("allows admin to access all modules with expected actions", () => {
    expect(can("admin", "templates", "publish")).toBe(true);
    expect(can("admin", "template_bundles", "create")).toBe(true);
    expect(can("admin", "event_categories", "delete")).toBe(true);
    expect(can("admin", "settings", "update")).toBe(true);
    expect(can("admin", "settings", "delete")).toBe(false);
    expect(can("admin", "users", "create")).toBe(true);
    expect(can("admin", "audit_log", "read")).toBe(true);
    expect(can("admin", "audit_log", "delete")).toBe(false);
  });

  it("exposes Template nav group to both admin and editor and resolves template/audit routes", () => {
    const editorGroups = filterNavGroups("editor");
    const editorTemplate = editorGroups.find((g) => g.id === "template");
    expect(editorTemplate?.modules.map((m) => m.href)).toEqual([
      "/admin/templates",
      "/admin/template-bundles",
    ]);
    expect(editorGroups.find((g) => g.id === "user-activity")).toBeUndefined();

    const adminGroups = filterNavGroups("admin");
    expect(adminGroups.find((g) => g.id === "user-activity")?.label).toBe(
      "Log Aktivitas",
    );

    expect(resolveNavMeta("/admin/templates")).toMatchObject({
      groupLabel: "Template",
      title: "Semua Template",
    });
    expect(resolveNavMeta("/admin/templates/new")).toMatchObject({
      groupLabel: "Template",
      title: "Semua Template",
    });
    expect(resolveNavMeta("/admin/templates/abc-123")).toMatchObject({
      groupLabel: "Template",
      title: "Semua Template",
    });
    expect(resolveNavMeta("/admin/template-bundles")).toMatchObject({
      groupLabel: "Template",
      title: "Paket Bundle",
    });
    expect(resolveNavMeta("/admin/audit-log")).toMatchObject({
      groupLabel: null,
      title: "Log Aktivitas",
    });
  });
});
