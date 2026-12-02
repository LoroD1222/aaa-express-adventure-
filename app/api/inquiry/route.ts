import { NextResponse } from "next/server";
import { inquirySchema, inquiryText } from "@/lib/inquiry";
import { email } from "@/lib/site";

const requests = new Map<string, { count: number; until: number }>();
const maxBytes = 16_384;
const hour = 3_600_000;

function attemptAllowed(key: string, now: number) {
  if (requests.size > 1000) {
    for (const [address, value] of requests)
      if (value.until <= now) requests.delete(address);
    if (requests.size > 1000) requests.delete(requests.keys().next().value!);
  }
  const prior = requests.get(key);
  if (!prior || prior.until <= now) {
    requests.set(key, { count: 1, until: now + hour });
    return true;
  }
  prior.count++;
  return prior.count <= 8;
}
const fail = (message: string, status: number) =>
  NextResponse.json({ message }, { status });

async function readPayload(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const decoder = new TextDecoder();
  let length = 0,
    data = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.length;
      if (length > maxBytes) {
        await reader.cancel();
        return null;
      }
      data += decoder.decode(value, { stream: true });
    }
    return JSON.parse(data + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && new URL(request.url).origin !== origin)
    return fail("Open the inquiry page and submit again.", 403);
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  )
    return fail("Send the inquiry as JSON.", 415);
  if (Number(request.headers.get("content-length")) > maxBytes)
    return fail("The inquiry is too long.", 413);
  let payload: unknown;
  try {
    payload = await readPayload(request);
  } catch {
    return fail("The inquiry could not be read.", 400);
  }
  if (payload === null) return fail("The inquiry is too long.", 413);
  const parsed = inquirySchema.safeParse(payload);
  if (!parsed.success)
    return NextResponse.json(
      {
        message: "Check the marked fields and try again.",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 422 },
    );
  if (parsed.data.website)
    return fail("The inquiry could not be accepted.", 400);

  const key = process.env.RESEND_API_KEY;
  const from = process.env.INQUIRY_FROM;
  if (!key || !from)
    return fail(
      "Email delivery is unavailable. Please contact our Arusha team directly.",
      503,
    );

  const client = request.headers
    .get("x-vercel-forwarded-for")
    ?.split(",")[0]
    .trim();
  if (client && !attemptAllowed(client, Date.now()))
    return fail("Too many attempts. Wait an hour or contact us directly.", 429);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + key,
        "Content-Type": "application/json",
        "Idempotency-Key": "aaa-inquiry/" + parsed.data.submissionId,
      },
      body: JSON.stringify({
        from,
        to: [process.env.INQUIRY_TO || email],
        reply_to: parsed.data.email,
        subject: "New Tanzania trip inquiry",
        text: inquiryText(parsed.data),
      }),
      signal: AbortSignal.timeout(12_000),
    });
    const receipt: unknown = response.ok ? await response.json() : null;
    if (
      !receipt ||
      typeof receipt !== "object" ||
      !("id" in receipt) ||
      typeof receipt.id !== "string"
    ) {
      return fail(
        "Your inquiry could not be sent. Try again or contact our Arusha team directly.",
        502,
      );
    }
    return NextResponse.json({ sent: true }, { status: 201 });
  } catch {
    return fail(
      "Email delivery timed out. Try again or contact our Arusha team directly.",
      502,
    );
  }
}
