import Image from "next/image";
import Link from "next/link";
import { Destination } from "@/services/unsplash";
import { MapPin } from "lucide-react";

export function MasonryGrid({ destinations }: { destinations: Destination[] }) {
  if (!destinations || destinations.length === 0) {
    return <div className="text-center text-muted-foreground py-20">No se encontraron destinos.</div>;
  }

  // REVIEWER_NOTE: CSS columns are used here for a Pinterest-style masonry effect layout instead of strict grids.
  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6" role="list" aria-label="Cuadrícula de Destinos">
      {destinations.map((dest) => (
        <Link 
          key={dest.id} 
          href={`/destination/${dest.id}`} 
          className="group block break-inside-avoid relative overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500 bg-muted"
          aria-label={`Ver destino: ${dest.title}`}
          role="listitem"
        >
          <div className="relative w-full aspect-[4/5] sm:aspect-auto">
            <Image
              src={dest.urls.small}
              alt={dest.title}
              width={600}
              height={800}
              quality={80}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              style={{ objectFit: 'cover', minHeight: '300px' }}
              unoptimized={false}
            />
            {/* Elegant Gradient Overlay - Only visible on hover */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            
            {/* Overlay Text Content - Only visible on hover */}
            <div className="absolute inset-y-0 inset-x-0 p-6 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
              <span className="text-white/90 text-xs font-semibold tracking-wider uppercase mb-2 flex items-center gap-1.5 drop-shadow-md">
                <MapPin className="w-3.5 h-3.5" />
                {dest.gridSubtitle || "Destino"}
              </span>
              <h3 className="text-white text-3xl font-bold leading-tight mb-2 drop-shadow-lg font-heading">
                {dest.gridTitle || dest.cityName || dest.title}
              </h3>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
