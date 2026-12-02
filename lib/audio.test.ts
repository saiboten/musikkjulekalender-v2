import { describe, expect, it } from "vitest";
import { audioResponse, parseRange } from "./audio";

const stored = `data:audio/mpeg;base64,${Buffer.from("0123456789").toString("base64")}`;
const get = (range?: string) =>
  audioResponse(
    new Request("http://x/", { headers: range ? { range } : {} }),
    stored
  );

describe("parseRange", () => {
  it("reads open, closed and suffix ranges", () => {
    expect(parseRange("bytes=0-1", 10)).toEqual([0, 1]);
    expect(parseRange("bytes=4-", 10)).toEqual([4, 9]);
    expect(parseRange("bytes=-3", 10)).toEqual([7, 9]);
    expect(parseRange("bytes=5-100", 10)).toEqual([5, 9]);
  });

  it("sends the whole file without a usable header", () => {
    expect(parseRange(null, 10)).toBeNull();
    expect(parseRange("items=0-1", 10)).toBeNull();
  });

  it("rejects ranges past the end", () => {
    expect(parseRange("bytes=10-", 10)).toBe("unsatisfiable");
  });
});

describe("audioResponse", () => {
  it("serves the whole file with length and range support", async () => {
    const res = get();
    expect(res.status).toBe(200);
    expect(res.headers.get("accept-ranges")).toBe("bytes");
    expect(res.headers.get("content-length")).toBe("10");
    expect(await res.text()).toBe("0123456789");
  });

  it("answers Safari's probe with 206", async () => {
    const res = get("bytes=0-1");
    expect(res.status).toBe(206);
    expect(res.headers.get("content-range")).toBe("bytes 0-1/10");
    expect(res.headers.get("content-type")).toBe("audio/mpeg");
    expect(await res.text()).toBe("01");
  });

  it("returns 416 past the end", () => {
    const res = get("bytes=20-");
    expect(res.status).toBe(416);
    expect(res.headers.get("content-range")).toBe("bytes */10");
  });
});
