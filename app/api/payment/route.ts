import { handleApiError, jsonError, jsonOk } from '@/lib/http';
import { resolvePaymentUrl } from '@/lib/payments';
import { getCampById } from '@/lib/repositories/camp-repository';
import { z } from 'zod';

const paymentSchema = z.object({
  campId: z.string().trim().min(1)
});

export async function POST(request: Request) {
  try {
    const { campId } = paymentSchema.parse(await request.json());
    const camp = await getCampById(campId);

    if (!camp) {
      return jsonError('Лагерь не найден', 404);
    }

    return jsonOk({ paymentUrl: await resolvePaymentUrl(camp, request) });
  } catch (error) {
    return handleApiError(error);
  }
}
