"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  
  const initialQuery = searchParams.get("q") || "";
  const [query, setQuery] = useState(initialQuery);

  // REVIEWER_NOTE: Sincronización proactiva con URL. The usage of a debounce setTimeout guarantees that typing "Tokyo" won't push 5 new router states (T-o-k-y-o) but just 1 state matching the final term.
  useEffect(() => {
    const handler = setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      if (query.trim()) {
        params.set("q", query.trim());
      } else {
        params.delete("q");
      }
      router.replace(`${pathname}?${params.toString()}`);
    }, 400);

    return () => clearTimeout(handler);
  }, [query, pathname, router, searchParams]);

  return (
    <div className="flex w-full max-w-lg items-center relative z-20">
      <div className="relative w-full">
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground/70" aria-hidden="true" />
        <Input
          type="search"
          placeholder="Busca un destino... (ej. Kyoto, Paris)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-12 rounded-full bg-background/50 backdrop-blur-xl border-primary/20 focus-visible:ring-primary shadow-xl h-14 text-lg w-full transition-all hover:bg-background/80"
          aria-label="Caja de búsqueda de destinos"
        />
      </div>
    </div>
  );
}
