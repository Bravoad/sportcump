import { CampCard } from '@/components/CampCard';
import { CampFilters } from '@/components/CampFilters';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { directions } from '@/data/directions';
import { createSlug } from '@/lib/format';
import { campFiltersSchema } from '@/lib/validation';
import { listCamps, listCities } from '@/lib/repositories/camp-repository';
import type { CampFilters as CampFiltersType } from '@/types/camp';
import Link from 'next/link';

type HomePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function pickParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const filters = campFiltersSchema.parse({
    query: pickParam(params.query),
    city: pickParam(params.city),
    direction: pickParam(params.direction)
  }) as CampFiltersType;

  const [camps, cities] = await Promise.all([listCamps(filters), listCities()]);

  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <h1>Спортивные лагеря для активного лета</h1>
              <p>
                Выбирайте лагеря по городу и направлению, смотрите подробности, оставляйте заявку и переходите к оплате на сайте.
              </p>
            </div>
            <div className="hero-card">
              <strong>{camps.length}</strong>
              <span>активных лагерей доступно в каталоге прямо сейчас</span>
            </div>
          </div>
        </section>

        <section id="catalog" className="container" aria-labelledby="catalog-title">
          <h2 id="catalog-title" className="section-title">Каталог лагерей</h2>
          <CampFilters cities={cities} filters={filters} />
          {camps.length > 0 ? (
            <div className="grid">
              {camps.map((camp) => (
                <CampCard key={camp.id} camp={camp} />
              ))}
            </div>
          ) : (
            <div className="panel">
              <p className="muted">По выбранным фильтрам лагерей не найдено. Попробуйте изменить город или направление.</p>
            </div>
          )}
        </section>

        <section className="container seo-links" aria-labelledby="seo-links-title">
          <h2 id="seo-links-title" className="section-title">Подборки лагерей</h2>
          <div className="link-list">
            {cities.map((city) => (
              <Link key={city} className="badge" href={`/cities/${createSlug(city)}`}>
                {city}
              </Link>
            ))}
            {directions.map((direction) => (
              <Link key={direction.value} className="badge" href={`/directions/${direction.value}`}>
                {direction.label}
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
