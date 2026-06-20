import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import Link from 'next/link';

export default function PaymentPlaceholderPage() {
  return (
    <>
      <Header />
      <main className="container detail">
        <div className="panel stack">
          <h1 className="section-title">Оплата не настроена</h1>
          <p className="muted">
            Для боевого запуска укажите PAYMENT_FALLBACK_URL или индивидуальную paymentUrl у лагеря. После этого кнопка оплаты будет вести на платёжную страницу.
          </p>
          <Link className="button" href="/">
            Вернуться в каталог
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
