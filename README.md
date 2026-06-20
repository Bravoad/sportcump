# Sport Camps Aggregator

MVP сайта-агрегатора спортивных лагерей: каталог, поиск, фильтры, страницы лагерей, заявки, простая админка и переход к оплате.

## СПОСОБЫ ПОДДЕРЖАТЬ МЕНЯ ФИНАНСОВО:

Отправить донат вне стримов: https://www.donationalerts.com/r/bravoad

Номер  карты для перевода:2202 2083 0793 4340 МИР Кирилл Евгеньевич Р.

Эксклюзивный контент: https://boosty.to/bravoad

## Стек

- Next.js App Router
- TypeScript
- Supabase / PostgreSQL
- Zod
- Vitest + React Testing Library

## Возможности MVP

- Главная страница с каталогом лагерей.
- Поиск по названию и описанию.
- Фильтры по городу и направлению.
- Детальная страница каждого лагеря.
- Форма заявки с серверной валидацией.
- Админка по паролю.
- Добавление лагеря через админку.
- Скрытие лагеря из каталога.
- Просмотр заявок.
- Переход к оплате через индивидуальную paymentUrl или общий PAYMENT_FALLBACK_URL.
- Локальные seed-данные, если Supabase ещё не подключён.

## Быстрый запуск

```bash
npm install
cp .env.example .env.local
npm run dev
```

Откройте:

```text
http://localhost:3000
```

Админка:

```text
http://localhost:3000/admin
```

Пароль по умолчанию, если не задан `ADMIN_PASSWORD`:

```text
change-me
```

Для реального запуска обязательно поменяйте `ADMIN_PASSWORD` и `ADMIN_SESSION_SECRET`.
Дополнительно можно задать `MANAGER_PASSWORD` и `CAMP_OWNER_PASSWORD` для входа под ролями менеджера и владельца лагеря.

## Подключение Supabase

1. Создайте проект Supabase.
2. Выполните SQL из `supabase/schema.sql`.
3. При необходимости выполните `supabase/seed.sql`.
4. Заполните `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ADMIN_PASSWORD=strong-password
MANAGER_PASSWORD=manager-password
CAMP_OWNER_PASSWORD=owner-password
ADMIN_SESSION_SECRET=long-random-secret
SUPABASE_STORAGE_BUCKET=camp-images
PAYMENT_PROVIDER=fallback
PAYMENT_FALLBACK_URL=https://payment-link.example
YOOKASSA_SHOP_ID=
YOOKASSA_SECRET_KEY=
CLOUDPAYMENTS_PUBLIC_ID=
CLOUDPAYMENTS_API_SECRET=
CLOUDPAYMENTS_REQUIRE_CONFIRMATION=false
```

Если Supabase-переменные не заполнены, проект работает на локальных seed-данных. Это удобно для просмотра, но не подходит для продакшена, потому что данные не сохраняются надёжно между перезапусками.

Для загрузки изображений используется Supabase Storage bucket `camp-images`. SQL из `supabase/schema.sql` создаёт публичный bucket с лимитом 5 МБ на файл.

## Оплата

Сайт не хранит платёжные данные. Кнопка оплаты запрашивает `/api/payment`, API возвращает ссылку, после чего пользователь переходит на платёжную страницу.

Можно использовать:

- общую ссылку `PAYMENT_FALLBACK_URL`;
- отдельную `paymentUrl` для каждого лагеря;
- `PAYMENT_PROVIDER=yookassa` с `YOOKASSA_SHOP_ID` и `YOOKASSA_SECRET_KEY`;
- `PAYMENT_PROVIDER=cloudpayments` с `CLOUDPAYMENTS_PUBLIC_ID` и `CLOUDPAYMENTS_API_SECRET`.

Webhook endpoint: `/api/payment/webhook?provider=yookassa` или `/api/payment/webhook?provider=cloudpayments`.

## Telegram-уведомления по заявкам

Заполните переменные:

```env
TELEGRAM_BOT_TOKEN=...
TELEGRAM_CHAT_ID=...
```

Если они не указаны, заявка просто сохраняется без уведомления.

## Тесты

```bash
npm test
```

Покрыто:

- валидация заявки;
- нормализация необязательных полей;
- фильтр `direction=all`;
- базовый рендер карточки лагеря.

## Лицензия и поддержка

Проект распространяется по лицензии MIT. Подробности — в `LICENSE`.

Способы получить помощь, сообщить о проблеме или поддержать проект описаны в `SUPPORT.md`.

## Структура

```text
app/                 страницы и API route handlers
components/          UI-компоненты
lib/                 бизнес-логика, валидация, auth, payment, repositories
data/                справочники и seed-данные
types/               TypeScript-типы
supabase/            SQL-схема и seed для базы
tests/               настройка тестового окружения
public/images/       SVG-заглушки изображений лагерей
```

## Доработано после MVP

- Полноценное редактирование существующих лагерей из UI.
- Загрузка изображений в Supabase Storage.
- Интеграция ЮKassa/CloudPayments с webhook endpoint.
- Статусы заявок в админке.
- SEO-страницы городов и направлений.
- Защита формы заявки через rate limit, проверочный вопрос и honeypot.
- Роли: администратор, менеджер, владелец лагеря.

## Что стоит доработать дальше

- Привязка владельца к конкретным лагерям через таблицу пользователей.
- Продакшен-captcha через Turnstile, hCaptcha или reCAPTCHA.
- Таблица заказов/платежей для полной сверки webhook-уведомлений.
