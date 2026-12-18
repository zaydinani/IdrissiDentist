import { getRepository } from "@/lib/data";
import { badRequest, NO_STORE, slotsQuerySchema } from "@/lib/data/availability-query";

/** GET /api/slots?treatment=&dentist=&date=YYYY-MM-DD → free times on one day. */
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const query = slotsQuerySchema.safeParse(params);
  if (!query.success) return badRequest(query.error);
  const slots = await getRepository().getSlots({
    serviceId: query.data.treatment,
    practitionerId: query.data.dentist,
    date: query.data.date,
    includeTaken: true,
  });
  return Response.json({ slots }, { headers: NO_STORE });
}
