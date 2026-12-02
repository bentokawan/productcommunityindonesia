import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AdminSelect, CheckboxCard } from "@/features/admin/ui/form/controls";

function collectTsxFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      out.push(...collectTsxFiles(full));
    } else if (full.endsWith(".tsx") || full.endsWith(".ts")) {
      out.push(full);
    }
  }
  return out;
}

describe("admin form controls (shadcn/ui wrappers)", () => {
  it("CheckboxCard renders role=checkbox and hidden input value=on when defaultChecked", () => {
    const html = renderToStaticMarkup(
      <CheckboxCard name="is_published" label="Aktif" defaultChecked />,
    );
    expect(html).toContain('role="checkbox"');
    expect(html).toContain('name="is_published"');
    expect(html).toContain('value="on"');
  });

  it("AdminSelect renders hidden native <select> with name and required", () => {
    const html = renderToStaticMarkup(
      <AdminSelect
        name="category_id"
        required
        options={[
          { value: "c1", label: "Sharing Session" },
          { value: "c2", label: "Workshop" },
        ]}
      />,
    );
    expect(html).toContain("<select");
    expect(html).toContain('name="category_id"');
    expect(html).toContain("required");
  });

  it("leaves no raw <select>, <textarea>, or datetime-local inside features/admin", () => {
    const adminDir = join(process.cwd(), "src", "features", "admin");
    const files = collectTsxFiles(adminDir);
    const hits: string[] = [];
    for (const file of files) {
      const content = readFileSync(file, "utf8");
      if (/<select|<textarea|datetime-local/.test(content)) {
        hits.push(file);
      }
    }
    expect(hits).toEqual([]);
  });
});
