import { brand } from "@/brand.config";
import { getRepository } from "@/lib/data";
import { getContent } from "@/lib/data/content";
import { localeSchema } from "@/lib/data/schemas/common";
import { tokenSchema } from "@/lib/booking/view";
import { buildIcs } from "@template-dental/shared/ics";

const HEADERS = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

/** GET /api/calendar?ref=<token>&locale=en → the visit as an .ics file for any calendar app. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = tokenSchema.safeParse(url.searchParams.get("ref"));
  const locale = localeSchema.catch("en").parse(url.searchParams.get("locale"));
  if (!token.success) return new Response("Not found", { status: 404, headers: HEADERS });

  const view = await getRepository().getAppointmentByToken(token.data, locale);
  if (!view || view.state === "cancelled") {
    return new Response("Not found", { status: 404, headers: HEADERS });
  }
  const { visit } = getContent(locale).home;
  const a = view.appointment;
  const ics = buildIcs({
    uid: `${a.id}@${brand.shortName.toLowerCase()}.clinic`,
    startsAt: a.startsAt,
    endsAt: a.endsAt,
    title: `${view.serviceName} · ${brand.name}`,
    location: `${brand.address.street}, ${visit.floor}, ${brand.address.city}`,
    description: `${view.practitionerName} · ${a.reference}`,
  });
  return new Response(ics, {
    headers: {
      ...HEADERS,
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="visit-${a.reference}.ics"`,
    },
  });
}
