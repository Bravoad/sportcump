import { getCurrentUserRole, isRoleAllowed } from '@/lib/auth';
import { handleApiError, jsonError, jsonOk } from '@/lib/http';
import { deactivateCamp, updateCamp } from '@/lib/repositories/camp-repository';
import { campUpdateSchema } from '@/lib/validation';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const role = await getCurrentUserRole();

    if (!isRoleAllowed(role, ['admin', 'manager', 'owner'])) {
      return jsonError('Нужна авторизация администратора', 401);
    }

    const { id } = await context.params;
    const input = campUpdateSchema.parse(await request.json());
    const normalizedInput = { ...input };

    if ('paymentUrl' in normalizedInput) {
      normalizedInput.paymentUrl = normalizedInput.paymentUrl || null;
    }

    const camp = await updateCamp(id, normalizedInput);

    return jsonOk({ data: camp });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const role = await getCurrentUserRole();

    if (!isRoleAllowed(role, ['admin', 'manager', 'owner'])) {
      return jsonError('Нужна авторизация администратора', 401);
    }

    const { id } = await context.params;
    await deactivateCamp(id);

    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
