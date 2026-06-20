import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { LeadForm } from '@/components/LeadForm';
import { PaymentButton } from '@/components/PaymentButton';
import { directionLabels } from '@/data/directions';
import { formatPrice } from '@/lib/format';
import { getCampBySlug, listCamps } from '@/lib/repositories/camp-repository';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type CampPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const camps = await listCamps();
  return camps.map((camp) => ({ slug: camp.slug }));
}

export async function generateMetadata({ params }: CampPageProps) {
  const { slug } = await params;
  const camp = await getCampBySlug(slug);

  if (!camp) {
    return { title: 'Лагерь не найден' };
  }

  return {
    title: `${camp.title} — Sport Camps`,
    description: camp.shortDescription
  };
}

export default async function CampPage({ params }: CampPageProps) {
  const { slug } = await params;
  const camp = await getCampBySlug(slug);

  if (!camp) {
    notFound();
  }

  return (
    <>
      <Header />
      <main className="detail">
        <div className="container detail-grid">
          <div>
            <Image
              className="detail-image"
              src={camp.imageUrl}
              alt={`Фото лагеря ${camp.title}`}
              width={900}
              height={560}
              priority
            />
          </div>
          <div className="stack">
            <Link className="muted" href="/">
              ← Вернуться в каталог
            </Link>
            <div className="badges">
              <span className="badge">{camp.city}</span>
              <span className="badge">{directionLabels[camp.direction]}</span>
              <span className="badge">{camp.ageFrom}–{camp.ageTo} лет</span>
            </div>
            <h1>{camp.title}</h1>
            <p className="muted">{camp.fullDescription}</p>
            <div className="panel stack">
              <strong>Даты: {camp.dates}</strong>
              <strong>Адрес: {camp.address}</strong>
              <strong className="price">Стоимость: {formatPrice(camp.price)}</strong>
              <PaymentButton campId={camp.id} />
            </div>
            <div className="panel stack">
              <h2 className="section-title">Оставить заявку</h2>
              <LeadForm campId={camp.id} />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
