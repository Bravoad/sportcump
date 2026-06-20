import type { Camp } from '@/types/camp';
import type { Lead } from '@/types/lead';

export async function notifyAboutLead(lead: Lead, camp: Camp): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    return;
  }

  const text = [
    'Новая заявка на спортивный лагерь',
    `Лагерь: ${camp.title}`,
    `Имя: ${lead.name}`,
    `Телефон: ${lead.phone}`,
    lead.email ? `Email: ${lead.email}` : null,
    lead.comment ? `Комментарий: ${lead.comment}` : null
  ]
    .filter(Boolean)
    .join('\n');

  const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text })
  });

  if (!response.ok) {
    throw new Error('Не удалось отправить уведомление в Telegram');
  }
}
