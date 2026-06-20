import { handleApiError, jsonError, jsonOk } from '@/lib/http';
import { verifyCloudPaymentsHmac } from '@/lib/payments';
import { updateLeadStatus } from '@/lib/repositories/lead-repository';

type WebhookProvider = 'yookassa' | 'cloudpayments';

function resolveProvider(request: Request): WebhookProvider {
  const url = new URL(request.url);
  const provider = url.searchParams.get('provider');

  if (provider === 'cloudpayments' || request.headers.has('content-hmac') || request.headers.has('x-content-hmac')) {
    return 'cloudpayments';
  }

  return 'yookassa';
}

function parseBody(rawBody: string, contentType: string | null): Record<string, unknown> {
  if (contentType?.includes('application/json')) {
    return JSON.parse(rawBody) as Record<string, unknown>;
  }

  return Object.fromEntries(new URLSearchParams(rawBody));
}

function getNestedObject(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

async function markLeadPaid(metadata: unknown): Promise<void> {
  const data = getNestedObject(metadata);
  const leadId = data?.leadId;

  if (typeof leadId === 'string' && leadId) {
    await updateLeadStatus(leadId, 'paid');
  }
}

function parseJsonField(value: unknown): unknown {
  if (getNestedObject(value)) {
    return value;
  }

  if (typeof value !== 'string' || !value) {
    return null;
  }

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const provider = resolveProvider(request);
    const rawBody = await request.text();
    const payload = parseBody(rawBody, request.headers.get('content-type'));

    if (provider === 'cloudpayments') {
      const signature = request.headers.get('content-hmac') || request.headers.get('x-content-hmac');

      if (!verifyCloudPaymentsHmac(rawBody, signature)) {
        return jsonError('Некорректная подпись CloudPayments', 401);
      }

      await markLeadPaid(parseJsonField(payload.Data) ?? parseJsonField(payload.JsonData));
      return jsonOk({ code: 0 });
    }

    const event = typeof payload.event === 'string' ? payload.event : '';
    const object = getNestedObject(payload.object);

    if (event === 'payment.succeeded') {
      await markLeadPaid(object?.metadata);
    }

    return jsonOk({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
