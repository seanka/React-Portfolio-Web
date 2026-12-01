import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { loadResource, retryResource } from "./useResource";

// The cache is module-level, so each test uses its own key.

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("resource cache", () => {
  it("shares one request between callers of the same key", async () => {
    const fetcher = vi.fn(async () => "data");
    const first = loadResource("shared", fetcher);
    const second = loadResource("shared", fetcher);
    expect(second).toBe(first);
    await expect(first).resolves.toBe("data");
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it("keeps a failure cached until a retry starts a fresh request", async () => {
    const fetcher = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce("back online");

    await expect(loadResource("flaky", fetcher)).rejects.toThrow("offline");
    await expect(loadResource("flaky", fetcher)).rejects.toThrow("offline");
    expect(fetcher).toHaveBeenCalledTimes(1);

    await expect(retryResource("flaky", fetcher)).resolves.toBe("back online");
    await expect(loadResource("flaky", fetcher)).resolves.toBe("back online");
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it("turns a fetcher that throws synchronously into a rejection", async () => {
    const fetcher = () => {
      throw new Error("missing config");
    };
    await expect(loadResource("sync-throw", fetcher)).rejects.toThrow("missing config");
  });
});
