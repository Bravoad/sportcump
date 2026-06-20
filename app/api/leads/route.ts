import { getCurrentUserRole, isRoleAllowed } from '@/lib/auth';
import { handleApiError, jsonError, jsonOk } from '@/lib/http';
import { getCampById } from '@/lib/repositories/camp-repository';
import { createLead, listLeads } from '@/lib/repositories/lead-repository';
import { notifyAboutLead } from '@/lib/notifications';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { leadCreateSchema } from '@/lib/validation';

const LEAD_RATE_LIMIT = 5;
const LEAD_RATE_LIMIT_WINDOW_MS = 1000 * 60 * 15;

function isCaptchaValid(answer: string): boolean {
  return answer.trim() === '9';
}

export async function GET() {
  try {
    const role = await getCurrentUserRole();

    if (!isRoleAllowed(role, ['admin', 'manager'])) {
      return jsonError('Нужна авторизация администратора', 401);
    }

    return jsonOk({ data: await listLeads() });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = leadCreateSchema.parse(await request.json());

    if (!isCaptchaValid(input.captchaAnswer)) {
      return jsonError('Проверочный вопрос заполнен неверно', 422);
    }

    const rateLimitKey = `lead:${getClientIp(request)}:${input.campId}`;

    if (!checkRateLimit(rateLimitKey, LEAD_RATE_LIMIT, LEAD_RATE_LIMIT_WINDOW_MS)) {
      return jsonError('Слишком много заявок. Попробуйте позже.', 429);
    }

    const camp = await getCampById(input.campId);

    if (!camp) {
      return jsonError('Выбранный лагерь не найден', 404);
    }

    const lead = await createLead(input);

    try {
      await notifyAboutLead(lead, camp);
    } catch {
      // Заявка уже сохранена, поэтому не ломаем пользовательский сценарий из-за уведомления.
    }

    return jsonOk({ data: lead }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
