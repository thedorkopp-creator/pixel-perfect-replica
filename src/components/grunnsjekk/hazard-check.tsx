import { ClientOnly } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { toast } from "sonner";

import { AddressSearch } from "@/components/grunnsjekk/address-search";
import { BrandMark } from "@/components/grunnsjekk/brand-mark";
import { HazardCard } from "@/components/grunnsjekk/hazard-card";
import { HAZARDS, type LayerState, type SelectedPlace } from "@/lib/hazards";

const HazardMap = lazy(() => import("@/components/grunnsjekk/hazard-map"));

function MapFallback() {
  return (
    <div className="flex size-full items-center justify-center bg-secondary text-sm text-muted-foreground">
      Laster kart…
    </div>
  );
}

export function HazardCheck() {
  const [layers, setLayers] = useState<LayerState>({ kvikkleire: false, flom: false, radon: false });
  const [selected, setSelected] = useState<SelectedPlace | null>(null);
  const [locating, setLocating] = useState(false);

  const locate = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Nettleseren din støtter ikke posisjon.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        setSelected({
          label: "Din posisjon",
          detail: null,
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        });
      },
      () => {
        setLocating(false);
        toast.error("Vi fikk ikke hentet posisjonen din. Sjekk at stedstjenester er slått på.");
      },
      { enableHighAccuracy: true, timeout: 10_000 },
    );
  };

  return (
    <div className="relative flex min-h-dvh flex-col bg-background lg:grid lg:h-dvh lg:grid-cols-[minmax(400px,480px)_minmax(0,1fr)] lg:overflow-hidden">
      <div className="contents lg:block lg:h-dvh lg:overflow-y-auto lg:border-r lg:border-border">
        <header className="order-1 flex h-14 shrink-0 items-center gap-2.5 px-4 lg:h-auto lg:px-8 lg:pt-8">
          <BrandMark className="size-8" />
          <span className="font-display text-xl font-semibold tracking-tight">Grunnsjekk</span>
        </header>

        <div className="order-3 px-4 pt-6 lg:px-8 lg:pt-10">
          <h1 className="font-display text-3xl font-semibold leading-[1.1] tracking-tight text-balance lg:text-4xl">
            Sjekk grunnen før du kjøper bolig
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Søk opp en adresse og se om området er utsatt for kvikkleire, flom eller radon – rett
            fra offentlige kart.
          </p>
        </div>

        <div className="absolute inset-x-3 top-17 z-20 lg:static lg:px-8 lg:pt-6">
          <AddressSearch
            locating={locating}
            onLocate={locate}
            onSelect={(hit) =>
              setSelected({ label: hit.label, detail: hit.detail, lat: hit.lat, lon: hit.lon })
            }
          />
        </div>

        <main className="order-4 space-y-4 px-4 pb-6 pt-5 lg:px-8">
          {selected && (
            <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg border border-primary bg-card p-4 shadow-card">
              <MapPin className="size-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Valgt adresse
                </p>
                <p className="truncate font-medium">{selected.label}</p>
                {selected.detail && (
                  <p className="truncate text-sm text-muted-foreground">{selected.detail}</p>
                )}
              </div>
            </div>
          )}

          <p className="text-sm text-muted-foreground">
            Slå på et kartlag for å se det i kartet.
          </p>

          {HAZARDS.map((hazard) => (
            <HazardCard
              key={hazard.id}
              hazard={hazard}
              active={layers[hazard.id]}
              onToggle={(active) => setLayers((current) => ({ ...current, [hazard.id]: active }))}
            />
          ))}
        </main>

        <footer className="order-5 px-4 pb-8 lg:px-8">
          <div className="rounded-lg border border-border bg-secondary p-4 text-xs leading-relaxed text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">Kilder:</span> Adressesøk fra
              Kartverket. Kvikkleire og flom fra NVE. Radon fra NGU. Kartgrunnlag fra OpenStreetMap
              via OpenFreeMap, flyfoto fra Esri.
            </p>
            <p className="mt-2">
              <span className="font-semibold text-foreground">Viktig:</span> Kartene er veiledende
              oversiktskart og viser ikke faren for den enkelte bolig. De erstatter ikke
              tilstandsrapport, radonmåling eller faglig vurdering av grunnforholdene. Grunnsjekk
              tar ikke ansvar for beslutninger som tas på bakgrunn av kartene.
            </p>
          </div>
        </footer>
      </div>

      <section
        aria-label="Kart"
        className="relative order-2 h-[54dvh] min-h-80 shrink-0 lg:order-none lg:h-dvh"
      >
        <ClientOnly fallback={<MapFallback />}>
          <Suspense fallback={<MapFallback />}>
            <HazardMap layers={layers} selected={selected} />
          </Suspense>
        </ClientOnly>
      </section>
    </div>
  );
}
