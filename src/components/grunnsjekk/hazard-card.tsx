import * as SwitchPrimitive from "@radix-ui/react-switch";
import { Droplets, Mountain, Wind, type LucideIcon } from "lucide-react";

import type { Hazard, HazardId, RiskTone } from "@/lib/hazards";
import { cn } from "@/lib/utils";

const ICONS: Record<HazardId, LucideIcon> = {
  kvikkleire: Mountain,
  flom: Droplets,
  radon: Wind,
};

const TONE_CLASS: Record<RiskTone, string> = {
  low: "bg-risk-low",
  medium: "bg-risk-medium",
  high: "bg-risk-high",
};

interface HazardCardProps {
  hazard: Hazard;
  active: boolean;
  onToggle: (active: boolean) => void;
}

export function HazardCard({ hazard, active, onToggle }: HazardCardProps) {
  const Icon = ICONS[hazard.id];
  const titleId = `hazard-${hazard.id}-title`;

  return (
    <article
      className={cn(
        "rounded-lg border bg-card p-5 shadow-card transition-colors",
        active ? "border-primary" : "border-border",
      )}
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-md transition-colors",
            active ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 id={titleId} className="truncate font-display text-lg font-semibold leading-tight">
              {hazard.title}
            </h2>
            <span className="shrink-0 rounded-sm border border-border px-1.5 py-0.5 text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">
              {hazard.source}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">{hazard.summary}</p>
        </div>
        <SwitchPrimitive.Root
          checked={active}
          onCheckedChange={onToggle}
          aria-labelledby={titleId}
          className="relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full bg-input transition-colors before:absolute before:-inset-x-1 before:-inset-y-2 before:content-[''] focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring data-[state=checked]:bg-primary"
        >
          <SwitchPrimitive.Thumb className="pointer-events-none block size-6 translate-x-1 rounded-full bg-card shadow-sm transition-transform data-[state=checked]:translate-x-7" />
        </SwitchPrimitive.Root>
      </div>

      <ul className="mt-4 space-y-2 border-t border-border pt-4">
        {hazard.legend.map((item) => (
          <li key={item.tone} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-2.5 text-sm">
            <span
              className={cn("mt-1 size-3 shrink-0 rounded-full", TONE_CLASS[item.tone])}
              aria-hidden="true"
            />
            <span>
              <span className="font-medium">{item.label}:</span>{" "}
              <span className="text-muted-foreground">{item.text}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-md bg-secondary p-3.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          For deg som skal kjøpe
        </p>
        <p className="mt-1.5 text-sm leading-relaxed">{hazard.buyerAdvice}</p>
      </div>
    </article>
  );
}
