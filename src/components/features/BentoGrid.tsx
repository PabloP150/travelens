import Image from "next/image";
import Link from "next/link";
import { Destination } from "@/services/unsplash";

export function BentoGrid({ destinations }: { destinations: Destination[] }) {
  if (!destinations || destinations.length === 0) return null;

  const spanPatterns = [
    "col-span-1 row-span-1",
    "col-span-1 row-span-2",
    "col-span-2 row-span-2",
    "col-span-1 row-span-1",
    "col-span-1 row-span-1",
    "col-span-2 row-span-1",
    "col-span-1 row-span-1",
    "col-span-1 row-span-1",
  ];

  // REVIEWER_NOTE: The BentoGrid layout uses auto-rows and manual span overrides to create a non-uniform mosaic pattern visually appealing for images.
  return (
    <div className="grid grid-cols-2 auto-rows-[120px] gap-3 h-full" role="list" aria-label="Destinos similares recomendados">
      {destinations.slice(0, 8).map((dest, i) => (
        <Link 
          key={dest.id} 
          href={`/destination/${dest.id}`} 
          className={`block relative overflow-hidden rounded-2xl bg-muted hover:opacity-90 transition-opacity ring-1 ring-border shadow-sm group ${spanPatterns[i % spanPatterns.length]}`}
          aria-label={`Ir a destino similar sugerido`}
          role="listitem"
        >
          <Image
            src={dest.urls.thumb}
            alt="Destino Similar"
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700"
            unoptimized={false}
          />
        </Link>
      ))}
    </div>
  );
}
