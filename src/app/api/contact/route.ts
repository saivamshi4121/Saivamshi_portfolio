import { isIP } from "node:net";
import { Resend } from "resend";
import { contactCopy } from "@/content/contact";
import { validateContact } from "@/lib/contact-validation";

const hour = 60 * 60 * 1000;
const attempts = new Map<string, { count: number; expires: number }>();
let nextCleanup = 0;

function rateLimit(request: Request) {
  const now = Date.now();
  if (now >= nextCleanup) {
    for (const [ip, entry] of attempts) {
      if (entry.expires <= now) attempts.delete(ip);
    }
    nextCleanup = now + hour;
  }

  const forwarded = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  const real = request.headers.get("x-real-ip")?.trim();
  const ip = [forwarded, real].find((address) => address && isIP(address)) ?? "unknown";
  let entry = attempts.get(ip);
  if (!entry || entry.expires <= now) {
    entry = { count: 0, expires: now + hour };
    attempts.set(ip, entry);
  }
  if (entry.count >= 5) return Math.ceil((entry.expires - now) / 1000);
  entry.count++;
}

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => entities[character]);
}

export async function POST(request: Request) {
  const { errors, fields, subject } = contactCopy;
  const unavailable = () => Response.json({ error: errors.unavailable }, { status: 503 });

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return Response.json({ error: errors.malformed }, { status: 400 });
  }

  if (input && typeof input === "object" && "website" in input && input.website) {
    return Response.json({ ok: true });
  }

  const retryAfter = rateLimit(request);
  if (retryAfter) {
    return Response.json({ error: errors.limited }, {
      status: 429,
      headers: { "Retry-After": String(retryAfter) },
    });
  }

  const result = validateContact(input);
  if (!result.success) {
    return Response.json({ error: errors.invalid, fields: result.fields }, { status: 400 });
  }

  const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) return unavailable();

  const { name, email, message } = result.data;
  try {
    const resend = new Resend(RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject,
      text: `${fields.name}: ${name}\n${fields.email}: ${email}\n\n${message}`,
      html: `<p>${fields.name}: ${escapeHtml(name)}<br>${fields.email}: ${escapeHtml(email)}</p><p>${escapeHtml(message).replace(/\r?\n/g, "<br>")}</p>`,
    });
    if (!error) return Response.json({ ok: true });
  } catch {
    return unavailable();
  }
  return unavailable();
}
