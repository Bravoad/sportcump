import { getCurrentUserRole, isRoleAllowed } from '@/lib/auth';
import { handleApiError, jsonError, jsonOk } from '@/lib/http';
import { createCamp, listCamps } from '@/lib/repositories/camp-repository';
import { campCreateSchema, campFiltersSchema } from '@/lib/validation';

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const filters = campFiltersSchema.parse({
      query: url.searchParams.get('query') ?? undefined,
      city: url.searchParams.get('city') ?? undefined,
      direction: url.searchParams.get('direction') ?? undefined
    });
    const role = await getCurrentUserRole();
    const includeInactive = url.searchParams.get('includeInactive') === 'true' && Boolean(role);

    return jsonOk({ data: await listCamps(filters, includeInactive) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const role = await getCurrentUserRole();

    if (!isRoleAllowed(role, ['admin', 'manager', 'owner'])) {
      return jsonError('Нужна авторизация администратора', 401);
    }

    const input = campCreateSchema.parse(await request.json());
    const camp = await createCamp({ ...input, paymentUrl: input.paymentUrl || null });

    return jsonOk({ data: camp }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
