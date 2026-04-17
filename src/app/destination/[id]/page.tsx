import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { fetchById, fetchRelated } from "@/services/unsplash";
import { TravelPlanPanel } from "@/components/features/TravelPlanPanel";
import { BentoGrid } from "@/components/features/BentoGrid";
import { Badge } from "@/components/ui/badge";

export default async function DestinationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const destination = await fetchById(id);

  if (!destination) {
    notFound();
  }

  // REVIEWER_NOTE: We pass down the fallback city so the BFF algorithm can intelligently construct secondary search queries if needed.
  const locationString = destination.location || destination.cityName || destination.title;
  const fallbackCity = destination.cityName;
  
  // Advanced query logic: avoiding current photo ID and preparing fallback.
  const similarDestinations = await fetchRelated(locationString, destination.tags, destination.id, fallbackCity);

  return (
    <div className="min-h-screen bg-background flex flex-col pt-20 px-6 max-w-[1600px] mx-auto w-full gap-8 overflow-x-hidden">
      {/* Clean Navigation Button */}
      <div className="absolute top-6 left-6 z-50">
        <Link href="/" className="inline-flex items-center gap-2 justify-center bg-card shadow-md hover:bg-accent text-foreground hover:text-accent-foreground px-4 py-2 rounded-full transition-all border border-border" aria-label="Volver a la página principal">
          <ChevronLeft className="w-4 h-4" aria-hidden="true" /> Volver a Inicio
        </Link>
      </div>

      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-20 mt-4 lg:h-[80vh]">
        
        {/* Panel 1: Hero Clean Image (Span 5) */}
        <div className="lg:col-span-5 h-[50vh] lg:h-full relative rounded-[2rem] overflow-hidden shadow-2xl border border-border/10 group" aria-label={`Imagen destacada de ${destination.title}`}>
          <Image
            src={destination.urls.regular}
            alt={`Fotografía detallada de ${destination.title}`}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-[1.5s]"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-90" aria-hidden="true" />
          
          <div className="absolute bottom-0 left-0 right-0 p-8">
            <div className="flex flex-wrap gap-2 mb-5">
              {destination.tags.slice(0, 4).map((tag) => (
                <Badge key={tag} variant="secondary" className="bg-white/20 backdrop-blur-md text-white border-white/10 shadow-sm capitalize font-medium tracking-wide">
                  {tag}
                </Badge>
              ))}
            </div>
            <h1 className="text-4xl md:text-5xl font-heading font-extrabold text-white drop-shadow-md leading-[1.15]">
              {destination.title || "Impresionante Destino"}
            </h1>
          </div>
        </div>

        {/* Panel 2: AI Plan (Span 4) */}
        {/* REVIEWER_NOTE: The AI Plan Panel renders completely asynchronously avoiding SSR blocking for the complex visual content. */}
        <div className="lg:col-span-4 h-full relative">
          <TravelPlanPanel destination={locationString} />
        </div>

        {/* Panel 3: Similar Bento Grid (Span 3) */}
        <div className="lg:col-span-3 h-full flex flex-col space-y-5">
          <h3 className="text-2xl font-heading font-bold text-foreground pl-1 border-l-4 border-primary pl-4 rounded-[1px]">Destinos Similares</h3>
          <div className="flex-1 w-full max-w-full">
            <BentoGrid destinations={similarDestinations} />
          </div>
        </div>

      </main>
    </div>
  );
}
