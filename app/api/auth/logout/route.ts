import { clearAdminCookie } from '@/lib/auth';
import { handleApiError, jsonOk } from '@/lib/http';

export async function POST() {
  try {
    await clearAdminCookie();
    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
