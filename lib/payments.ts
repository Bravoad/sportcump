import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { Camp } from '@/types/camp';

type PaymentProvider = 'fallback' | 'yookassa' | 'cloudpayments';

type YooKassaPaymentResponse = {
  confirmation?: {
    confirmation_url?: string;
  };
  description?: string;
};

type CloudPaymentsOrderResponse = {
  Success?: boolean;
  Message?: string | null;
  Model?: {
    Url?: string;
  };
};

function getPaymentProvider(): PaymentProvider {
  const provider = process.env.PAYMENT_PROVIDER;

  if (provider === 'yookassa' || provider === 'cloudpayments') {
    return provider;
  }

  return 'fallback';
}

function getSiteUrl(request?: Request): string {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, '');
  }

  if (!request) {
    return 'http://localhost:3000';
  }

  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

function buildBasicAuth(login: string, password: string): string {
  return `Basic ${Buffer.from(`${login}:${password}`).toString('base64')}`;
}

function getFallbackPaymentUrl(camp: Camp): string {
  return camp.paymentUrl || process.env.PAYMENT_FALLBACK_URL || '/payment-placeholder';
}

async function createYooKassaPaymentUrl(camp: Camp, request: Request): Promise<string> {
  const shopId = process.env.YOOKASSA_SHOP_ID;
  const secretKey = process.env.YOOKASSA_SECRET_KEY;

  if (!shopId || !secretKey) {
    return getFallbackPaymentUrl(camp);
  }

  const siteUrl = getSiteUrl(request);
  const response = await fetch('https://api.yookassa.ru/v3/payments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Idempotence-Key': randomUUID(),
      Authorization: buildBasicAuth(shopId, secretKey)
    },
    body: JSON.stringify({
      amount: {
        value: camp.price.toFixed(2),
        currency: 'RUB'
      },
      capture: true,
      confirmation: {
        type: 'redirect',
        return_url: `${siteUrl}/payment-placeholder`
      },
      description: `Оплата лагеря ${camp.title}`,
      metadata: {
        campId: camp.id,
        campSlug: camp.slug
      }
    })
  });

  const result = (await response.json().catch(() => null)) as YooKassaPaymentResponse | null;
  const paymentUrl = result?.confirmation?.confirmation_url;

  if (!response.ok || !paymentUrl) {
    throw new Error(result?.description ?? 'ЮKassa не вернула ссылку на оплату');
  }

  return paymentUrl;
}

async function createCloudPaymentsPaymentUrl(camp: Camp): Promise<string> {
  const publicId = process.env.CLOUDPAYMENTS_PUBLIC_ID;
  const apiSecret = process.env.CLOUDPAYMENTS_API_SECRET;

  if (!publicId || !apiSecret) {
    return getFallbackPaymentUrl(camp);
  }

  const response = await fetch('https://api.cloudpayments.ru/orders/create', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: buildBasicAuth(publicId, apiSecret)
    },
    body: JSON.stringify({
      Amount: camp.price,
      Currency: 'RUB',
      Description: `Оплата лагеря ${camp.title}`,
      InvoiceId: `camp-${camp.id}-${Date.now()}`,
      AccountId: camp.id,
      RequireConfirmation: process.env.CLOUDPAYMENTS_REQUIRE_CONFIRMATION === 'true',
      SendEmail: false,
      JsonData: {
        campId: camp.id,
        campSlug: camp.slug
      }
    })
  });

  const result = (await response.json().catch(() => null)) as CloudPaymentsOrderResponse | null;
  const paymentUrl = result?.Model?.Url;

  if (!response.ok || !result?.Success || !paymentUrl) {
    throw new Error(result?.Message || 'CloudPayments не вернул ссылку на оплату');
  }

  return paymentUrl;
}

export async function resolvePaymentUrl(camp: Camp, request: Request): Promise<string> {
  const provider = getPaymentProvider();

  if (provider === 'yookassa') {
    return createYooKassaPaymentUrl(camp, request);
  }

  if (provider === 'cloudpayments') {
    return createCloudPaymentsPaymentUrl(camp);
  }

  return getFallbackPaymentUrl(camp);
}

export function verifyCloudPaymentsHmac(rawBody: string, signature: string | null): boolean {
  const secret = process.env.CLOUDPAYMENTS_API_SECRET;

  if (!secret || !signature) {
    return false;
  }

  const expected = createHmac('sha256', secret).update(rawBody, 'utf8').digest('base64');
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (signatureBuffer.length !== expectedBuffer.length) {
    return false;
  }

  return timingSafeEqual(signatureBuffer, expectedBuffer);
}
