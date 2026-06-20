import { CampCard } from '@/components/CampCard';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { createSlug } from '@/lib/format';
import { listCamps, listCities } from '@/lib/repositories/camp-repository';
import Link from 'next/link';
import { notFound } from 'next/navigation';

type CityPageProps = {
  params: Promise<{ city: string }>;
};

export async function generateStaticParams() {
  const cities = await listCities();
  return cities.map((city) => ({ city: createSlug(city) }));
}

async function resolveCity(citySlug: string): Promise<string | null> {
  const cities = await listCities();
  return cities.find((city) => createSlug(city) === citySlug) ?? null;
}

export async function generateMetadata({ params }: CityPageProps) {
  const { city: citySlug } = await params;
  const city = await resolveCity(citySlug);

  if (!city) {
    return { title: 'Город не найден' };
  }

  return {
    title: `Спортивные лагеря в городе ${city} — Sport Camps`,
    description: `Подборка спортивных лагерей в городе ${city}: направления, цены, даты смен и заявки.`
  };
}

export default async function CityPage({ params }: CityPageProps) {
  const { city: citySlug } = await params;
  const city = await resolveCity(citySlug);

  if (!city) {
    notFound();
  }

  const camps = await listCamps({ city });

  return (
    <>
      <Header />
      <main className="container listing-page">
        <Link className="muted" href="/">
          ← Вернуться в каталог
        </Link>
        <section className="stack" aria-labelledby="city-title">
          <h1 id="city-title" className="section-title">
            Спортивные лагеря в городе {city}
          </h1>
          {camps.length > 0 ? (
            <div className="grid">
              {camps.map((camp) => (
                <CampCard key={camp.id} camp={camp} />
              ))}
            </div>
          ) : (
            <div className="panel">
              <p className="muted">Сейчас в этом городе нет активных лагерей.</p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
