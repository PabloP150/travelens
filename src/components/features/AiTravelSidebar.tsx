"use client";

import { useEffect, useState } from "react";
import { TravelPlan } from "@/services/gemini";
import { Sparkles, Map, Compass, Utensils } from "lucide-react";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";

export function AiTravelSidebar({ destination }: { destination: string }) {
  const [plan, setPlan] = useState<TravelPlan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPlan() {
      try {
        const response = await fetch("/api/ai-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ destination, context: "Experiencia inmersiva, cultura, y paisajes." }),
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
      <Card className="border-none shadow-xl bg-background/50 backdrop-blur-xl h-full flex flex-col items-center justify-center p-8 space-y-6">
        <Sparkles className="w-12 h-12 text-primary animate-pulse" />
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
      <Card className="border-destructive/30 shadow-sm bg-destructive/5 text-center p-6 mt-6">
        <p className="text-destructive font-medium">{error || "¡Ups! Algo salió mal."}</p>
      </Card>
    );
  }

  return (
    <Card className="border-none shadow-2xl bg-card h-full overflow-hidden flex flex-col relative rounded-3xl">
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
        <Compass className="w-48 h-48" />
      </div>
      
      <CardHeader className="bg-primary pb-8 pt-8 rounded-b-[2rem] relative z-10 text-primary-foreground shadow-lg">
        <div className="flex items-center gap-2 mb-2">
          <Badge variant="secondary" className="font-medium tracking-wide bg-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/30 border-none">
            <Sparkles className="w-3 h-3 mr-1" /> IA GENERADO
          </Badge>
        </div>
        <CardTitle className="text-3xl font-heading tracking-tight leading-tight">
          Itinerario Premium: {destination}
        </CardTitle>
        <p className="mt-4 text-primary-foreground/90 font-medium leading-relaxed">
          {plan.intro}
        </p>
      </CardHeader>

      <ScrollArea className="flex-1 p-6 relative z-10">
        <div className="space-y-8 pb-8">
          {plan.days.map((day) => (
            <div key={day.day} className="relative pl-6">
              {/* Timeline Connector */}
              <div className="absolute left-[11px] top-6 bottom-[-24px] w-[2px] bg-border last:hidden" />
              
              <div className="flex items-center gap-3 mb-3">
                <span className="relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground ring-4 ring-background">
                  {day.day}
                </span>
                <h4 className="text-lg font-bold font-heading text-foreground">{day.title}</h4>
              </div>
              
              <ul className="space-y-3 mt-4 ml-2">
                {day.activities.map((activity, idx) => (
                  <li key={idx} className="flex items-start bg-muted/50 rounded-xl p-4 transition-colors hover:bg-muted">
                    <div className="mr-3 mt-0.5 w-1.5 h-1.5 rounded-full bg-primary/60 shrink-0" />
                    <span className="text-sm text-foreground/80 leading-relaxed font-medium">{activity}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8 pt-4 border-t border-border/50">
            <div className="bg-accent/10 rounded-2xl p-5 border border-accent/20">
              <div className="flex items-center gap-2 mb-2 text-accent">
                <Map className="w-5 h-5" />
                <h5 className="font-bold">Gema Oculta</h5>
              </div>
              <h6 className="font-semibold text-foreground mb-1">{plan.hiddenGem.title}</h6>
              <p className="text-sm text-muted-foreground">{plan.hiddenGem.description}</p>
            </div>

            <div className="bg-secondary p-5 rounded-2xl border border-border/30">
              <div className="flex items-center gap-2 mb-2 text-primary">
                <Utensils className="w-5 h-5" />
                <h5 className="font-bold">Sabor Local</h5>
              </div>
              <h6 className="font-semibold text-foreground mb-1">{plan.localFood.dish}</h6>
              <p className="text-sm text-muted-foreground">{plan.localFood.description}</p>
            </div>
          </div>
        </div>
      </ScrollArea>
    </Card>
  );
}
