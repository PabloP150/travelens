import Image from "next/image";
import Link from "next/link";
import { Destination } from "@/services/unsplash";
import { MapPin } from "lucide-react";

export function MasonryGrid({ destinations }: { destinations: Destination[] }) {
  if (!destinations || destinations.length === 0) {
    return <div className="text-center text-muted-foreground py-20">No se encontraron destinos.</div>;
  }

  return (
    <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
      {destinations.map((dest) => (
        <Link key={dest.id} href={`/destination/${dest.id}`} className="group block break-inside-avoid relative overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500">
          <div className="relative w-full aspect-[4/5] sm:aspect-auto">
            <Image
              src={dest.urls.regular}
              alt={dest.title}
              width={600}
              height={800}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              style={{ objectFit: 'cover', minHeight: '300px' }}
              unoptimized={false}
            />
            {/* Elegant Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-300" />
            
            {/* Overlay Text Content */}
            <div className="absolute bottom-0 left-0 right-0 p-6 flex flex-col justify-end">
              <span className="text-white/80 text-xs font-medium tracking-wider uppercase mb-2 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                {dest.gridSubtitle || "Destino"}
              </span>
              <h3 className="text-white text-2xl font-semibold leading-tight mb-2 drop-shadow-md">
                {dest.gridTitle || dest.cityName || dest.title}
              </h3>
              <p className="text-white/70 line-clamp-2 text-sm opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                {dest.description || `Explora lo mejor de ${dest.cityName || 'este lugar'}.`}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
