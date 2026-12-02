import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MediaCard, MediaCardGrid } from "@/features/admin/ui/media-card";

describe("MediaCard", () => {
  it("renders fallback when imageUrl is null", () => {
    const html = renderToStaticMarkup(
      <MediaCard
        imageUrl={null}
        fallback={<span data-testid="emoji">🎤</span>}
        title="Sharing Session"
        subtitle="Rutin tiap bulan"
        footer={<span>Aksi</span>}
      />,
    );
    expect(html).toContain("🎤");
    expect(html).not.toContain("<img");
    expect(html).toContain("Sharing Session");
  });

  it("applies opacity-50 on image when inactive", () => {
    const html = renderToStaticMarkup(
      <MediaCard
        imageUrl="https://example.com/a.jpg"
        title="Slide 1"
        inactive
        footer={<span>Toggle</span>}
      />,
    );
    expect(html).toContain("<img");
    expect(html).toContain("opacity-50");
  });

  it("MediaCardGrid renders 5-column xl grid", () => {
    const html = renderToStaticMarkup(
      <MediaCardGrid>
        <div>Item</div>
      </MediaCardGrid>,
    );
    expect(html).toContain("grid-cols-2");
    expect(html).toContain("xl:grid-cols-5");
  });
});
