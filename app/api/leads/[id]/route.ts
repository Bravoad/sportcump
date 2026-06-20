import { getCurrentUserRole, isRoleAllowed } from '@/lib/auth';
import { handleApiError, jsonError, jsonOk } from '@/lib/http';
import { updateLeadStatus } from '@/lib/repositories/lead-repository';
import { leadUpdateSchema } from '@/lib/validation';

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const role = await getCurrentUserRole();

    if (!isRoleAllowed(role, ['admin', 'manager'])) {
      return jsonError('Нужна авторизация администратора', 401);
    }

    const { id } = await context.params;
    const input = leadUpdateSchema.parse(await request.json());
    const lead = await updateLeadStatus(id, input.status);

    return jsonOk({ data: lead });
  } catch (error) {
    return handleApiError(error);
  }
}
