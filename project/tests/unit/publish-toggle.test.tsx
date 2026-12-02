import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { PublishToggle } from "@/features/admin/ui/publish-toggle";

describe("PublishToggle", () => {
  it("renders active switch with Aktif label when checked", () => {
    const html = renderToStaticMarkup(
      <PublishToggle
        checked={true}
        pending={false}
        onCheckedChange={() => {}}
        label="Slide Hero"
      />,
    );

    expect(html).toContain('role="switch"');
    expect(html).toContain('aria-checked="true"');
    expect(html).toContain('aria-label="Status Slide Hero"');
    expect(html).toContain("Aktif");
    expect(html).not.toContain('disabled=""');
  });

  it("renders inactive switch with Nonaktif label when unchecked", () => {
    const html = renderToStaticMarkup(
      <PublishToggle
        checked={false}
        pending={false}
        onCheckedChange={() => {}}
        label="Webinar"
      />,
    );

    expect(html).toContain('role="switch"');
    expect(html).toContain('aria-checked="false"');
    expect(html).toContain("Nonaktif");
  });

  it("disables the switch while pending", () => {
    const html = renderToStaticMarkup(
      <PublishToggle
        checked={true}
        pending={true}
        onCheckedChange={() => {}}
        label="Grup Komunitas"
      />,
    );

    expect(html).toContain('disabled=""');
  });
});
