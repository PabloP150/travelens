import { SearchBar } from "@/components/features/SearchBar";
import { MasonryGrid } from "@/components/features/MasonryGrid";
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
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-white selection:bg-blue-500/20">
      
      {/* Clean Minimalist Hero Section */}
      <section className="relative px-6 pt-24 pb-16 md:pt-32 md:pb-20 overflow-hidden flex items-center justify-center">
        <div className="relative z-10 w-full max-w-3xl mx-auto flex flex-col items-center text-center">
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-[#1a4b9c] mb-4 font-heading">
            TraveLens
          </h1>
          
          <p className="text-lg md:text-xl text-gray-500 mb-10 max-w-xl font-light">
            Descubre tu próximo destino con el poder de la IA y la inspiración visual.
          </p>

          <div className="w-full flex justify-center">
            <SearchBar />
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-24">
        {query && (
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-heading font-medium text-foreground">
              Resultados para &quot;{query}&quot;
            </h2>
          </div>
        )}
        
        <MasonryGrid destinations={destinations} />
      </main>
      
      {/* Footer */}
      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border/20">
        &copy; {new Date().getFullYear()} TraveLens.
      </footer>
    </div>
  );
}
