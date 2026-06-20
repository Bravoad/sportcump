import { CampCard } from '@/components/CampCard';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { directionLabels, directions } from '@/data/directions';
import { listCamps } from '@/lib/repositories/camp-repository';
import type { CampDirection } from '@/types/camp';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type DirectionPageProps = {
  params: Promise<{ direction: string }>;
};

function isDirection(value: string): value is CampDirection {
  return value in directionLabels;
}

export function generateStaticParams() {
  return directions.map((direction) => ({ direction: direction.value }));
}

export async function generateMetadata({ params }: DirectionPageProps) {
  const { direction } = await params;

  if (!isDirection(direction)) {
    return { title: 'Направление не найдено' };
  }

  const label = directionLabels[direction];

  return {
    title: `${label}: спортивные лагеря — Sport Camps`,
    description: `Подборка лагерей по направлению ${label.toLowerCase()}: города, цены, даты смен и заявки.`
  };
}

export default async function DirectionPage({ params }: DirectionPageProps) {
  const { direction } = await params;

  if (!isDirection(direction)) {
    notFound();
  }

  const camps = await listCamps({ direction });
  const label = directionLabels[direction];

  return (
    <>
      <Header />
      <main className="container listing-page">
        <Link className="muted" href="/">
          ← Вернуться в каталог
        </Link>
        <section className="stack" aria-labelledby="direction-title">
          <h1 id="direction-title" className="section-title">
            {label}: спортивные лагеря
          </h1>
          {camps.length > 0 ? (
            <div className="grid">
              {camps.map((camp) => (
                <CampCard key={camp.id} camp={camp} />
              ))}
            </div>
          ) : (
            <div className="panel">
              <p className="muted">Сейчас в этом направлении нет активных лагерей.</p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
