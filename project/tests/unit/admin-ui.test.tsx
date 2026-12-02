import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  DateTimePicker,
  joinWibLocal,
  splitWibLocal,
} from "@/components/admin-ui/date-time-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/admin-ui/select";

describe("WIB local date-time helpers", () => {
  it("joins date and time into YYYY-MM-DDTHH:mm", () => {
    expect(joinWibLocal("2026-11-04", "23:30")).toBe("2026-11-04T23:30");
  });

  it("splits YYYY-MM-DDTHH:mm into calendar date and time", () => {
    expect(splitWibLocal("2026-11-04T23:30")).toEqual({
      date: "2026-11-04",
      time: "23:30",
    });
  });

  it("handles partial or empty strings safely", () => {
    expect(splitWibLocal("")).toEqual({ date: "", time: "" });
    expect(splitWibLocal("2026-11-04T09:05:00")).toEqual({
      date: "2026-11-04",
      time: "09:05",
    });
  });
});

describe("DateTimePicker", () => {
  it("renders hidden input with exact WIB value and formatted Indonesian date label", () => {
    const html = renderToStaticMarkup(
      <DateTimePicker
        name="starts_at_local"
        defaultValue="2026-11-04T23:30"
        required
      />,
    );
    expect(html).toContain('name="starts_at_local"');
    expect(html).toContain('value="2026-11-04T23:30"');
    expect(html).toContain("4 Nov 2026");
  });
});

describe("admin-ui Select", () => {
  it("renders a hidden native <select> when name is provided for FormData submission", () => {
    const html = renderToStaticMarkup(
      <Select name="layout" defaultValue="single">
        <SelectTrigger>
          <SelectValue placeholder="Pilih" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="single">Webinar (1 sesi)</SelectItem>
          <SelectItem value="multi_session">Class (Multi-sesi)</SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(html).toContain("<select");
    expect(html).toContain('name="layout"');
  });
});
