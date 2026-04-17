"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Sparkles, MapPin, Heart, Compass, Star } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Destination {
  id: string;
  title: string;
  cityName?: string;
  gridTitle?: string;
  gridSubtitle?: string;
  urls: { small: string; regular: string };
  tags: string[];
}

const SAMPLE_DESTINATIONS: Destination[] = [
  {
    id: "paris-1",
    title: "París, Francia",
    cityName: "París",
    gridTitle: "París",
    gridSubtitle: "Europa",
    urls: {
      small: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400",
      regular: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800",
    },
    tags: ["europa", "cultura", "gastronomía"],
  },
  {
    id: "tokyo-1",
    title: "Tokio, Japón",
    cityName: "Tokio",
    gridTitle: "Tokio",
    gridSubtitle: "Asia",
    urls: {
      small: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=400",
      regular: "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800",
    },
    tags: ["asia", "tecnología", "tradición"],
  },
  {
    id: "rome-1",
    title: "Roma, Italia",
    cityName: "Roma",
    gridTitle: "Roma",
    gridSubtitle: "Europa",
    urls: {
      small: "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=400",
      regular: "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?w=800",
    },
    tags: ["historia", "arte", "gastronomía"],
  },
  {
    id: "bali-1",
    title: "Bali, Indonesia",
    cityName: "Bali",
    gridTitle: "Bali",
    gridSubtitle: "Asia",
    urls: {
      small: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=400",
      regular: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800",
    },
    tags: ["playa", "naturaleza", "espiritualidad"],
  },
  {
    id: "nyc-1",
    title: "Nueva York, USA",
    cityName: "Nueva York",
    gridTitle: "Nueva York",
    gridSubtitle: "América",
    urls: {
      small: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=400",
      regular: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=800",
    },
    tags: ["ciudad", "cultura", "gastronomía"],
  },
  {
    id: "santorini-1",
    title: "Santorini, Grecia",
    cityName: "Santorini",
    gridTitle: "Santorini",
    gridSubtitle: "Europa",
    urls: {
      small: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400",
      regular: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800",
    },
    tags: ["isla", "romance", "playa"],
  },
];

type Tab = "explorar" | "favoritos" | "itinerario";

export default function TraveLensApp() {
  const [activeTab, setActiveTab] = useState<Tab>("explorar");
  const [query, setQuery] = useState("");
  const [destinations, setDestinations] = useState<Destination[]>(SAMPLE_DESTINATIONS);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);
  const [itinerary, setItinerary] = useState<string | null>(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setDestinations(SAMPLE_DESTINATIONS);
      return;
    }
    const handler = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        const result = await res.json();
        if (result.data && result.data.length > 0) {
          setDestinations(result.data);
        }
      } catch {
        // keep sample data on error
      }
    }, 400);
    return () => clearTimeout(handler);
  }, [query]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const generateItinerary = useCallback(async (dest: Destination) => {
    setSelectedDest(dest);
    setActiveTab("itinerario");
    setLoadingAI(true);
    setItinerary(null);
    try {
      const res = await fetch("/api/ai-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: dest.cityName || dest.title }),
      });
      const data = await res.json();
      if (data.plan) {
        setItinerary(data.plan.intro || JSON.stringify(data.plan));
      }
    } catch {
      setItinerary("No se pudo generar el itinerario.");
    } finally {
      setLoadingAI(false);
    }
  }, []);

  const favoriteDests = destinations.filter((d) => favorites.has(d.id));

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-slate-50 to-white selection:bg-blue-500/20">
      {/* Hero */}
      <section className="relative px-6 pt-24 pb-16 md:pt-32 md:pb-20 overflow-hidden flex items-center justify-center">
        <div className="relative z-10 w-full max-w-3xl mx-auto flex flex-col items-center text-center">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-[#1a4b9c] mb-4">
            TraveLens
          </h1>
          <p className="text-lg md:text-xl text-gray-500 mb-10 max-w-xl font-light">
            Descubre tu próximo destino con el poder de la IA y la inspiración visual.
          </p>

          {/* Search */}
          <div className="flex w-full max-w-lg items-center relative z-20">
            <div className="relative w-full">
              <Search
                className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground/70"
                aria-hidden="true"
              />
              <Input
                type="search"
                placeholder="Busca tu próxima aventura..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-12 rounded-full bg-white/90 backdrop-blur-xl border-gray-200 focus-visible:ring-blue-500 shadow-sm hover:shadow-md h-12 text-base w-full transition-all hover:bg-white"
                aria-label="Caja de búsqueda de destinos"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Navigation Tabs */}
      <nav
        className="w-full max-w-7xl mx-auto px-6 mb-6"
        aria-label="Navegación principal"
        role="navigation"
      >
        <div className="flex gap-2 border-b border-border/40 pb-0">
          {(
            [
              { id: "explorar", label: "Explorar", icon: Compass },
              { id: "favoritos", label: "Favoritos", icon: Star },
              { id: "itinerario", label: "Itinerario IA", icon: Sparkles },
            ] as { id: Tab; label: string; icon: React.ElementType }[]
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-t-lg transition-all border-b-2 ${
                activeTab === id
                  ? "border-[#1a4b9c] text-[#1a4b9c] bg-blue-50"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Icon className="w-4 h-4" aria-hidden="true" />
              {label}
              {id === "favoritos" && favorites.size > 0 && (
                <span className="ml-1 bg-[#1a4b9c] text-white text-xs rounded-full px-1.5 py-0.5">
                  {favorites.size}
                </span>
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 pb-24">
        {/* Explorar Tab */}
        {activeTab === "explorar" && (
          <section aria-label="Destinos de viaje">
            {query && (
              <h2 className="text-2xl font-medium text-foreground mb-8">
                Resultados para &quot;{query}&quot;
              </h2>
            )}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              role="list"
              aria-label="Cuadrícula de Destinos"
            >
              {destinations.map((dest) => (
                <article
                  key={dest.id}
                  className="group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500 bg-muted"
                  role="listitem"
                  aria-label={`Destino: ${dest.title}`}
                >
                  <div className="relative w-full aspect-[4/3] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={dest.urls.small}
                      alt={dest.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      style={{ minHeight: "200px" }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                    {/* Favorite button */}
                    <button
                      onClick={() => toggleFavorite(dest.id)}
                      aria-label={`${favorites.has(dest.id) ? "Quitar de" : "Añadir a"} favoritos: ${dest.title}`}
                      className="absolute top-3 right-3 z-10 p-2 rounded-full bg-white/20 backdrop-blur-sm hover:bg-white/40 transition-all"
                    >
                      <Heart
                        className={`w-4 h-4 ${favorites.has(dest.id) ? "fill-red-500 text-red-500" : "text-white"}`}
                      />
                    </button>

                    <div className="absolute bottom-0 left-0 right-0 p-5">
                      <span className="text-white/80 text-xs font-semibold tracking-wider uppercase mb-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3" aria-hidden="true" />
                        {dest.gridSubtitle || "Destino"}
                      </span>
                      <h3 className="text-white text-xl font-bold leading-tight">
                        {dest.gridTitle || dest.cityName || dest.title}
                      </h3>
                    </div>
                  </div>

                  <div className="p-4 flex gap-2">
                    <a
                      href={`/destination/${dest.id}`}
                      className="flex-1 text-center text-sm font-medium py-2 px-4 rounded-lg bg-[#1a4b9c] text-white hover:bg-[#1a4b9c]/90 transition-colors"
                      aria-label={`Ver detalles de ${dest.title}`}
                    >
                      Ver destino
                    </a>
                    <button
                      onClick={() => generateItinerary(dest)}
                      className="flex items-center gap-1.5 text-sm font-medium py-2 px-4 rounded-lg border border-[#1a4b9c] text-[#1a4b9c] hover:bg-blue-50 transition-colors"
                      aria-label={`Generar itinerario con IA para ${dest.title}`}
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      Generar IA
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* Favoritos Tab */}
        {activeTab === "favoritos" && (
          <section aria-label="Destinos favoritos">
            <h2 className="text-2xl font-medium text-foreground mb-8 flex items-center gap-2">
              <Heart className="w-6 h-6 text-red-500" aria-hidden="true" />
              Mis Favoritos
            </h2>
            {favoriteDests.length === 0 ? (
              <div className="text-center text-muted-foreground py-20">
                <Heart className="w-12 h-12 mx-auto mb-4 text-gray-300" aria-hidden="true" />
                <p>Aún no tienes destinos favoritos.</p>
                <button
                  onClick={() => setActiveTab("explorar")}
                  className="mt-4 px-6 py-2 rounded-full bg-[#1a4b9c] text-white text-sm font-medium hover:bg-[#1a4b9c]/90 transition-colors"
                >
                  Explorar destinos
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" role="list">
                {favoriteDests.map((dest) => (
                  <article
                    key={dest.id}
                    className="group relative overflow-hidden rounded-2xl shadow-sm hover:shadow-xl transition-all duration-500 bg-muted"
                    role="listitem"
                  >
                    <div className="relative w-full aspect-[4/3] overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={dest.urls.small}
                        alt={dest.title}
                        className="w-full h-full object-cover"
                        style={{ minHeight: "200px" }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                      <div className="absolute bottom-0 left-0 right-0 p-5">
                        <h3 className="text-white text-xl font-bold">
                          {dest.gridTitle || dest.title}
                        </h3>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Itinerario Tab */}
        {activeTab === "itinerario" && (
          <section
            aria-label="Itinerario generado por IA"
            className="max-w-2xl mx-auto"
          >
            <div className="flex items-center gap-3 mb-8">
              <Sparkles className="w-7 h-7 text-[#1a4b9c]" aria-hidden="true" />
              <h2 className="text-2xl font-medium text-foreground">Itinerario IA</h2>
            </div>

            {!selectedDest && !loadingAI && (
              <div className="text-center py-20 text-muted-foreground">
                <Sparkles
                  className="w-12 h-12 mx-auto mb-4 text-gray-300 animate-pulse"
                  aria-hidden="true"
                />
                <p className="mb-4">
                  Selecciona un destino y genera tu itinerario personalizado con IA.
                </p>
                <button
                  onClick={() => setActiveTab("explorar")}
                  className="px-6 py-2 rounded-full bg-[#1a4b9c] text-white text-sm font-medium hover:bg-[#1a4b9c]/90 transition-colors"
                >
                  Explorar destinos
                </button>
              </div>
            )}

            {loadingAI && (
              <div
                className="text-center py-20"
                aria-live="polite"
                aria-busy="true"
                aria-label="Generando itinerario con IA"
              >
                <Sparkles
                  className="w-12 h-12 mx-auto mb-4 text-[#1a4b9c] animate-pulse"
                  aria-hidden="true"
                />
                <p className="text-[#1a4b9c] font-medium">
                  IA diseñando tu experiencia premium...
                </p>
              </div>
            )}

            {selectedDest && !loadingAI && (
              <div className="space-y-6">
                <div className="rounded-2xl overflow-hidden shadow-xl border border-border/20">
                  <div className="relative h-48 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedDest.urls.regular}
                      alt={selectedDest.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1a4b9c]/90 to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <span className="text-xs font-bold tracking-widest text-white/70 uppercase block mb-1">
                        IA Generado
                      </span>
                      <h3 className="text-2xl font-bold text-white">
                        Itinerario: {selectedDest.cityName || selectedDest.title}
                      </h3>
                    </div>
                  </div>

                  <div className="p-6 bg-card">
                    {itinerary ? (
                      <p className="text-muted-foreground leading-relaxed">{itinerary}</p>
                    ) : (
                      <p className="text-muted-foreground">
                        No se pudo cargar el itinerario.
                      </p>
                    )}
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => generateItinerary(selectedDest)}
                        className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1a4b9c] text-white text-sm font-medium hover:bg-[#1a4b9c]/90 transition-colors shadow-sm"
                        aria-label="Regenerar itinerario con IA"
                      >
                        <Sparkles className="w-4 h-4" aria-hidden="true" />
                        Regenerar itinerario
                      </button>
                      <button
                        onClick={() => setActiveTab("explorar")}
                        className="px-5 py-2.5 rounded-lg border border-border text-sm font-medium hover:bg-accent transition-colors"
                      >
                        Otro destino
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border/20">
        &copy; {new Date().getFullYear()} TraveLens — Impulsado por IA
      </footer>
    </div>
  );
}
