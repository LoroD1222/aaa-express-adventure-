import "server-only";
import type { NextRequest } from "next/server";
import type { Inquiry } from "./inquiry";

type Contact = Pick<Inquiry, "name" | "email" | "phone" | "country" | "attribution">;
export type PortalTrip = {
  interested_in: string;
  travel_dates?: string;
  travellers: number;
  message: string;
};

export async function sendPortalInquiry(request: NextRequest, contact: Contact, trip: PortalTrip) {
  const key = process.env.PORTAL_FORM_KEY || process.env.PORTAL_FORM_FALLBACK_KEY;
  if (!key) {
    console.error("Safari Digital portal key is missing.");
    return false;
  }

  try {
    const ip = request.headers.get("x-vercel-forwarded-for")
      || request.headers.get("x-forwarded-for")
      || request.headers.get("x-real-ip");
    const response = await fetch("https://safari-digital-portal.vercel.app/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Portal-Key": key },
      body: JSON.stringify({
        name: contact.name,
        email: contact.email || undefined,
        phone: contact.phone || undefined,
        country: contact.country || undefined,
        interested_in: trip.interested_in,
        travel_dates: trip.travel_dates || undefined,
        travellers: trip.travellers,
        message: trip.message || undefined,
        ...contact.attribution,
        fbc: request.cookies.get("_fbc")?.value || undefined,
        fbp: request.cookies.get("_fbp")?.value || undefined,
        client_ip_address: ip?.split(",")[0].trim() || undefined,
        client_user_agent: request.headers.get("user-agent") || undefined,
      }),
      redirect: "error",
      signal: AbortSignal.timeout(5_000),
    });
    if (!response.ok) console.error("Safari Digital portal rejected the enquiry. HTTP", response.status);
    return response.ok;
  } catch (error) {
    console.error("Safari Digital portal delivery failed.", error instanceof Error ? error.name : "Unknown error");
    return false;
  }
}
