import { beforeEach, describe, expect, it, vi } from "vitest";

const { createPublicServerClientMock, eqMock, maybeSingleMock } = vi.hoisted(
  () => ({
    createPublicServerClientMock: vi.fn(),
    eqMock: vi.fn(),
    maybeSingleMock: vi.fn(),
  }),
);

vi.mock("next/cache", () => ({
  unstable_cache: <T extends (...args: unknown[]) => unknown>(fn: T) => fn,
}));

vi.mock("@/lib/supabase/server", () => ({
  createPublicServerClient: createPublicServerClientMock,
}));

import { getEventDetail } from "@/lib/queries/events";

describe("getEventDetail slug length validation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    maybeSingleMock.mockResolvedValue({ data: null, error: null });
    const queryChain = {
      select: vi.fn(),
      eq: eqMock,
      maybeSingle: maybeSingleMock,
    };
    queryChain.select.mockReturnValue(queryChain);
    eqMock.mockReturnValue(queryChain);
    createPublicServerClientMock.mockReturnValue({
      from: vi.fn().mockReturnValue(queryChain),
    });
  });

  it("accepts valid slugs between 81 and 120 characters and queries Supabase", async () => {
    const slug81 = "a".repeat(81);
    const slug120 = "b".repeat(120);

    await getEventDetail(slug81);
    expect(createPublicServerClientMock).toHaveBeenCalledTimes(1);
    expect(eqMock).toHaveBeenCalledWith("slug", slug81);

    await getEventDetail(slug120);
    expect(createPublicServerClientMock).toHaveBeenCalledTimes(2);
    expect(eqMock).toHaveBeenCalledWith("slug", slug120);
  });

  it("rejects slugs longer than 120 characters without querying Supabase", async () => {
    const slug121 = "c".repeat(121);

    const result = await getEventDetail(slug121);
    expect(result).toBeNull();
    expect(createPublicServerClientMock).not.toHaveBeenCalled();
  });
});
