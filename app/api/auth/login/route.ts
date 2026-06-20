import { createAdminToken, setAdminCookie, verifyStaffPassword } from '@/lib/auth';
import { handleApiError, jsonError, jsonOk } from '@/lib/http';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const password = typeof body.password === 'string' ? body.password : '';

    const role = verifyStaffPassword(password);

    if (!role) {
      return jsonError('Неверный пароль', 401);
    }

    await setAdminCookie(createAdminToken(role));
    return jsonOk({ ok: true, role });
  } catch (error) {
    return handleApiError(error);
  }
}
