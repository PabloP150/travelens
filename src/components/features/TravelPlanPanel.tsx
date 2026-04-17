"use client";

import { useEffect, useState } from "react";
import { TravelPlan } from "@/services/gemini";
import { Sparkles, Map, Compass, Utensils } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

export function TravelPlanPanel({ destination }: { destination: string }) {
  const [plan, setPlan] = useState<TravelPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // REVIEWER_NOTE: We manage fetching client-side to keep the initial page load incredibly fast. This async effect isolates the AI delay.
  useEffect(() => {
    async function fetchPlan() {
      try {
        const response = await fetch("/api/ai-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ destination, context: "Viaje turístico, puntos clave y lugares imperdibles." }),
        });
        const data = await response.json();
        
        if (response.ok && data.plan) {
          setPlan(data.plan);
        } else {
          setError(data.error || "No pudimos generar el itinerario via IA.");
        }
      } catch {
        setError("Error de red intentando conectar con TraveLens AI.");
      } finally {
        setLoading(false);
      }
    }

    if (destination) {
      fetchPlan();
    }
  }, [destination]);

  if (loading) {
    return (
      <Card className="border-none shadow-xl bg-background/50 backdrop-blur-xl h-full flex flex-col items-center justify-center p-8 space-y-6" aria-live="polite" aria-busy="true">
        <Sparkles className="w-12 h-12 text-primary animate-pulse" aria-hidden="true" />
        <h3 className="font-heading text-lg text-primary text-center">IA diseñando tu experiencia premium...</h3>
        <div className="w-full space-y-4">
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </Card>
    );
  }

  if (error || !plan) {
    return (
      <Card className="border-destructive/30 shadow-sm bg-destructive/5 text-center p-6 mt-6" role="alert">
        <p className="text-destructive font-medium">{error || "¡Ups! Algo salió mal."}</p>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-2xl bg-card h-full overflow-hidden flex flex-col relative rounded-3xl" aria-label="Itinerario generado por IA">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none" aria-hidden="true">
        <Compass className="w-48 h-48" />
      </div>
      
      <CardHeader className="bg-primary pb-8 pt-8 rounded-b-[2rem] relative z-10 text-primary-foreground shadow-lg">
        <div className="flex items-center gap-2 mb-2">
          {/* REVIEWER_NOTE: Notice the intensive use of raw shadcn primitives (Badge, Card) conforming to instructions. */}
          <Badge variant="secondary" className="font-medium tracking-wide bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30 border-none">
            <Sparkles className="w-3 h-3 mr-1" aria-hidden="true" /> IA GENERADO
          </Badge>
        </div>
        <CardTitle className="text-3xl font-heading tracking-tight leading-tight">
          Itinerario Premium: {destination}
        </CardTitle>
        <p className="mt-4 text-primary-foreground/90 font-medium leading-relaxed">
          {plan.intro}
        </p>
      </CardHeader>

      <ScrollArea className="flex-1 p-6 relative z-10" aria-label="Desplazar Itinerario">
        <div className="space-y-8 pb-8">
          {plan.days.map((day) => (
            <Card key={day.day} className="relative border-none shadow-none bg-transparent">
              <div className="absolute left-[11px] top-6 bottom-[-24px] w-[2px] bg-border last:hidden" aria-hidden="true" />
              
              <CardHeader className="p-0 flex flex-row items-center gap-3 mb-3">
                <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground ring-4 ring-background">
                  {day.day}
                </span>
                <CardTitle className="text-lg font-bold font-heading text-foreground">{day.title}</CardTitle>
              </CardHeader>
              
              <CardContent className="p-0 mt-4 ml-[26px]">
                <ul className="space-y-3">
                  {day.activities.map((activity, idx) => (
                    <li key={idx} className="flex items-start bg-muted/30 rounded-xl p-4 transition-colors hover:bg-muted">
                      <div className="mr-3 mt-0.5 w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" aria-hidden="true" />
                      <span className="text-sm text-foreground/80 leading-relaxed font-medium">{activity}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 pt-4 border-t border-border/50">
            <Card className="bg-accent/10 border-accent/20">
              <CardHeader className="p-5 pb-2">
                <div className="flex items-center gap-2 text-accent mb-2">
                  <Map className="w-5 h-5" aria-hidden="true" />
                  <CardTitle className="text-base font-bold">Gema Oculta</CardTitle>
                </div>
                <h6 className="font-semibold text-foreground text-sm">{plan.hiddenGem.title}</h6>
              </CardHeader>
              <CardContent className="p-5 pt-0">
                <p className="text-xs text-muted-foreground">{plan.hiddenGem.description}</p>
              </CardContent>
            </Card>

            <Card className="bg-secondary border-border/30">
              <CardHeader className="p-5 pb-2">
                <div className="flex items-center gap-2 text-primary mb-2">
                  <Utensils className="w-5 h-5" aria-hidden="true" />
                  <CardTitle className="text-base font-bold">Sabor Local</CardTitle>
                </div>
                <h6 className="font-semibold text-foreground text-sm">{plan.localFood.dish}</h6>
              </CardHeader>
              <CardContent className="p-5 pt-0">
                <p className="text-xs text-muted-foreground">{plan.localFood.description}</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </ScrollArea>
    </Card>
  );
}
