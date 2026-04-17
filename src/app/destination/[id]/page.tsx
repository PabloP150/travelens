import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Camera, ExternalLink } from "lucide-react";
import { fetchById } from "@/services/unsplash";
import { AiTravelSidebar } from "@/components/features/AiTravelSidebar";
import { Badge } from "@/components/ui/badge";

export default async function DestinationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const destination = await fetchById(id);

  if (!destination) {
    notFound();
  }

  const locationString = destination.location || destination.cityName || destination.title;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Immersive Header Image */}
      <div className="relative h-[60vh] md:h-[70vh] w-full">
        <Image
          src={destination.urls.full || destination.urls.regular}
          alt={destination.title}
          fill
          className="object-cover"
          priority
        />
        {/* Gradients to blend with background */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-black/30" />
        
        {/* Top Navbar overlay */}
        <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-center z-10">
          <Link href="/" className="inline-flex items-center gap-2 text-white/90 hover:text-white bg-black/20 hover:bg-black/40 backdrop-blur-md px-4 py-2 rounded-full transition-all">
            <ChevronLeft className="w-5 h-5" /> Regresar
          </Link>
          <div className="flex items-center gap-2 text-white/80 bg-black/20 backdrop-blur-md px-3 py-1.5 rounded-full text-xs">
            <Camera className="w-4 h-4" /> 
            <a href={`https://unsplash.com/@${destination.user.username}?utm_source=travelens&utm_medium=referral`} target="_blank" rel="noreferrer" className="hover:underline flex items-center gap-1">
              {destination.user.name} <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Hero Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8 md:p-16 max-w-7xl mx-auto w-full z-10">
          <div className="flex flex-wrap gap-2 mb-4">
            {destination.tags.slice(0, 4).map((tag) => (
              <Badge key={tag} variant="secondary" className="bg-background/20 backdrop-blur-md text-white border-none">
                {tag}
              </Badge>
            ))}
          </div>
          <h1 className="text-5xl md:text-7xl font-heading font-bold text-white mb-4 drop-shadow-lg">
            {destination.title}
          </h1>
          {destination.location && (
            <p className="text-white/80 text-lg md:text-2xl font-medium tracking-wide flex items-center gap-2 drop-shadow-md">
              {destination.location}
            </p>
          )}
        </div>
      </div>

      {/* Content Section */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
        
        {/* Left Column: Context */}
        <div className="lg:col-span-5 space-y-8">
          <h2 className="text-3xl font-heading font-bold">Descubre la Magia</h2>
          <p className="text-muted-foreground text-lg leading-relaxed">
            {destination.description || 
            `Ubicado en ${locationString}, este destino ofrece una de las vistas más impresionantes del mundo. Sumérgete en su cultura, admira sus paisajes y prepárate para una experiencia inigualable.`}
          </p>
          <div className="bg-card border border-border/50 rounded-3xl p-8 shadow-sm">
            <h3 className="text-xl font-heading font-semibold mb-4 text-primary">Información del Destino</h3>
            <ul className="space-y-4 text-muted-foreground">
              <li className="flex justify-between border-b border-border/40 pb-4">
                <span>Fotógrafo</span>
                <span className="font-medium text-foreground">{destination.user.name}</span>
              </li>
              <li className="flex justify-between border-b border-border/40 pb-4">
                <span>Ubicación</span>
                <span className="font-medium text-foreground">{destination.location || "Información no disponible"}</span>
              </li>
              <li className="flex justify-between pb-2">
                <span>Atractivo principal</span>
                <span className="font-medium text-foreground capitalize">{destination.tags[0] || "Turismo"}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: AI Plan */}
        <div className="lg:col-span-7 lg:-mt-32 z-20 relative min-h-[600px]">
          <AiTravelSidebar destination={locationString} />
        </div>

      </main>
    </div>
  );
}
