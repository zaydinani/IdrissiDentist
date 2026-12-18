import { getRepository } from "@/lib/data";
import { badRequest, monthQuerySchema, NO_STORE } from "@/lib/data/availability-query";

/** GET /api/availability?treatment=&dentist=&month=YYYY-MM → day statuses for the booking calendar. */
export async function GET(request: Request) {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const query = monthQuerySchema.safeParse(params);
  if (!query.success) return badRequest(query.error);
  const days = await getRepository().getMonthAvailability({
    serviceId: query.data.treatment,
    practitionerId: query.data.dentist,
    month: query.data.month,
  });
  return Response.json({ days }, { headers: NO_STORE });
}
