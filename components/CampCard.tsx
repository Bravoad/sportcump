import { directionLabels } from '@/data/directions';
import { formatPrice } from '@/lib/format';
import type { Camp } from '@/types/camp';
import Image from 'next/image';
import Link from 'next/link';

export function CampCard({ camp }: { camp: Camp }) {
  return (
    <article className="card">
      <Image
        className="card-image"
        src={camp.imageUrl}
        alt={`Фото лагеря ${camp.title}`}
        width={800}
        height={500}
      />
      <div className="card-body">
        <div className="badges">
          <span className="badge">{camp.city}</span>
          <span className="badge">{directionLabels[camp.direction]}</span>
          <span className="badge">{camp.ageFrom}–{camp.ageTo} лет</span>
        </div>
        <h2>{camp.title}</h2>
        <p>{camp.shortDescription}</p>
        <div className="card-footer">
          <span className="price">{formatPrice(camp.price)}</span>
          <Link className="button" href={`/camps/${camp.slug}`}>
            Подробнее
          </Link>
        </div>
      </div>
    </article>
  );
}
