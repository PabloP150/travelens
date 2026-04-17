"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function SearchBar() {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/?q=${encodeURIComponent(query)}`);
    } else {
      router.push(`/`);
    }
  };

  return (
    <form onSubmit={handleSearch} className="flex w-full max-w-lg items-center space-x-2">
      <div className="relative w-full">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Busca un destino... (ej. Kyoto, Paris)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10 rounded-full bg-background/80 backdrop-blur-sm border-primary/20 focus-visible:ring-primary shadow-sm h-12 text-base"
        />
      </div>
      <Button type="submit" className="rounded-full h-12 px-6 shadow-md transition-all hover:scale-105 active:scale-95">
        Buscar
      </Button>
    </form>
  );
}
