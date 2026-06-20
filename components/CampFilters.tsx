import { directions } from '@/data/directions';
import type { CampFilters } from '@/types/camp';

export function CampFilters({ cities, filters }: { cities: string[]; filters: CampFilters }) {
  return (
    <form className="filters" action="/" method="GET" aria-label="Фильтры лагерей">
      <input
        className="input"
        name="query"
        type="search"
        defaultValue={filters.query ?? ''}
        placeholder="Поиск по названию или описанию"
        aria-label="Поиск"
      />
      <select className="select" name="city" defaultValue={filters.city ?? ''} aria-label="Город">
        <option value="">Все города</option>
        {cities.map((city) => (
          <option key={city} value={city}>
            {city}
          </option>
        ))}
      </select>
      <select
        className="select"
        name="direction"
        defaultValue={filters.direction ?? 'all'}
        aria-label="Направление"
      >
        <option value="all">Все направления</option>
        {directions.map((direction) => (
          <option key={direction.value} value={direction.value}>
            {direction.label}
          </option>
        ))}
      </select>
      <button className="button" type="submit">
        Найти
      </button>
    </form>
  );
}
