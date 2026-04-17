import { SearchBar } from "@/components/features/SearchBar";
import { MasonryGrid } from "@/components/features/MasonryGrid";
import { Sparkles, Map as MapIcon, Compass } from "lucide-react";
import { headers } from "next/headers";
import { Destination } from "@/services/unsplash";

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const query = (await searchParams).q || "";
  
  const headersList = await headers();
  const host = headersList.get("host") || "localhost:3000";
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
  
  let destinations: Destination[] = [];
  
  try {
    const res = await fetch(`${protocol}://${host}/api/search${query ? `?q=${encodeURIComponent(query)}` : ''}`, {
      cache: "no-store"
    });
    const result = await res.json();
    if (result.data) {
      destinations = result.data;
    }
  } catch (e) {
    console.error("Home Page Fetch Error:", e);
  }

  return (
    <div className="min-h-screen flex flex-col bg-background selection:bg-primary/20">
      
      {/* Premium Hero Section */}
      <section className="relative px-6 py-24 md:py-32 overflow-hidden flex items-center justify-center">
        {/* Glow Effects */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none opacity-50 dark:opacity-30" />
        <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-accent/20 rounded-full blur-[100px] pointer-events-none opacity-40 dark:opacity-20" />
        
        <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8 ring-1 ring-primary/20">
            <Sparkles className="w-4 h-4" /> TraveLens AI v1.0
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6 font-heading leading-[1.1]">
            Descubre tu <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent font-semibold italic inline-block">próximo destino</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground mb-12 max-w-2xl font-light">
            Planifica viajes inolvidables con nuestra inteligencia artificial. Itinerarios premium y personalizados listos en segundos.
          </p>

          <div className="w-full flex justify-center">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-24">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-heading font-semibold text-foreground flex items-center gap-3">
            {query ? <Compass className="text-primary w-8 h-8" /> : <MapIcon className="text-primary w-8 h-8" />}
            {query ? `Resultados para "${query}"` : "Destinos Populares"}
          </h2>
        </div>
        
        <MasonryGrid destinations={destinations} />
      </main>
      
      {/* Footer */}
      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border/40">
        &copy; {new Date().getFullYear()} TraveLens by AI. Design meets Technology.
      </footer>
    </div>
  );
}
