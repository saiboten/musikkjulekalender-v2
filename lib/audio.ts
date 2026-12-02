/**
 * An audio response from a file stored in the database. Uploads are stored as
 * data URLs ("data:audio/mpeg;base64,…"); older rows may be bare base64.
 *
 * Honours the request's Range header: Safari (and iOS in particular) only
 * treats audio as seekable, with a duration, when the server answers byte
 * ranges with 206. Without it the track plays as a live stream that cannot
 * be scrubbed or restarted.
 */
export function audioResponse(
  request: Request,
  stored: string | null | undefined
) {
  const match = /^data:([^;,]*)(?:;[^,]*)?,/.exec(stored ?? "");
  const base64 = match ? stored!.slice(match[0].length) : (stored ?? "");
  const bytes = new Uint8Array(Buffer.from(base64, "base64"));
  const size = bytes.length;

  const headers = {
    "Content-Type": match?.[1] || "audio/mpeg",
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-cache",
  };

  const range = parseRange(request.headers.get("range"), size);

  if (range === "unsatisfiable") {
    return new Response(null, {
      status: 416,
      headers: { ...headers, "Content-Range": `bytes */${size}` },
    });
  }

  if (!range) {
    return new Response(bytes, {
      headers: { ...headers, "Content-Length": String(size) },
    });
  }

  const [start, end] = range;
  return new Response(bytes.subarray(start, end + 1), {
    status: 206,
    headers: {
      ...headers,
      "Content-Length": String(end - start + 1),
      "Content-Range": `bytes ${start}-${end}/${size}`,
    },
  });
}

/**
 * The inclusive [start, end] byte range a Range header asks for, null when
 * the whole file should be sent, or "unsatisfiable" for a 416. Only the first
 * range of a multi-range request is served.
 */
export function parseRange(
  header: string | null,
  size: number
): [number, number] | null | "unsatisfiable" {
  const match = /^bytes=(\d*)-(\d*)/.exec(header?.trim() ?? "");
  if (!match) return null;
  const [, from, to] = match;
  if (from === "" && to === "") return null;

  if (from === "") {
    // Suffix range: the last N bytes.
    const length = Number(to);
    if (length === 0 || size === 0) return "unsatisfiable";
    return [Math.max(0, size - length), size - 1];
  }

  const start = Number(from);
  if (start >= size) return "unsatisfiable";
  const end = to === "" ? size - 1 : Math.min(Number(to), size - 1);
  if (end < start) return null;
  return [start, end];
}

export const numberToHintFile = {
  1: "hint1file",
  2: "hint2file",
  3: "hint3file",
} as const;
