import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { LoaderCircle, LocateFixed, MapPin, Search } from "lucide-react";
import { useEffect, useId, useState, type KeyboardEvent } from "react";

import { searchAddresses, type AddressHit } from "@/lib/address-search";
import { cn } from "@/lib/utils";

const MIN_LENGTH = 3;

interface AddressSearchProps {
  onSelect: (hit: AddressHit) => void;
  onLocate: () => void;
  locating: boolean;
}

export function AddressSearch({ onSelect, onLocate, locating }: AddressSearchProps) {
  const [term, setTerm] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const listId = useId();

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(term.trim()), 250);
    return () => clearTimeout(timer);
  }, [term]);

  const enabled = debounced.length >= MIN_LENGTH;
  const query = useQuery({
    queryKey: ["adresser", debounced],
    queryFn: ({ signal }) => searchAddresses(debounced, signal),
    enabled,
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  });
  const results = enabled ? (query.data ?? []) : [];
  const showList = open && term.trim().length >= MIN_LENGTH;

  const choose = (hit: AddressHit) => {
    setTerm(hit.label);
    setOpen(false);
    onSelect(hit);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!showList || results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const hit = results[activeIndex] ?? results[0];
      if (hit) choose(hit);
    }
  };

  return (
    <div className="relative">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div className="relative min-w-0">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            type="search"
            role="combobox"
            aria-expanded={showList}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-label="Søk på boligadresse"
            autoComplete="off"
            enterKeyHint="search"
            placeholder="Søk på boligadresse i hele Norge..."
            value={term}
            onChange={(event) => {
              setTerm(event.target.value);
              setActiveIndex(0);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
            className="h-12 w-full rounded-md border border-border bg-card pl-11 pr-3 text-base shadow-float outline-hidden transition-colors placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-ring/40 lg:shadow-card"
          />
        </div>
        <button
          type="button"
          onClick={onLocate}
          disabled={locating}
          aria-label="Finn nær meg"
          title="Finn nær meg"
          className="flex size-12 shrink-0 items-center justify-center rounded-md border border-border bg-card text-primary shadow-float transition-colors hover:bg-secondary focus-visible:outline-hidden focus-visible:ring-3 focus-visible:ring-ring/40 disabled:opacity-60 lg:shadow-card"
        >
          {locating ? (
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          ) : (
            <LocateFixed className="size-5" aria-hidden="true" />
          )}
        </button>
      </div>

      <div
        id={listId}
        role="listbox"
        aria-label="Adresseforslag"
        className={cn(
          "absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-float",
          !showList && "hidden",
        )}
      >
        {results.map((hit, index) => (
          <div
            key={hit.id}
            role="option"
            tabIndex={-1}
            aria-selected={index === activeIndex}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => choose(hit)}
            onKeyDown={(event) => {
              if (event.key === "Enter") choose(hit);
            }}
            className={cn(
              "grid min-h-12 cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-b border-border px-3.5 py-2 last:border-b-0",
              index === activeIndex && "bg-secondary",
            )}
          >
            <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{hit.label}</span>
              <span className="block truncate text-xs text-muted-foreground">{hit.detail}</span>
            </span>
          </div>
        ))}
        {results.length === 0 && (
          <p className="px-3.5 py-3 text-sm text-muted-foreground">
            {query.isError
              ? "Adressesøket svarer ikke akkurat nå. Prøv igjen om litt."
              : query.isFetching || debounced !== term.trim()
                ? "Søker…"
                : "Ingen adresser funnet. Prøv gatenavn og husnummer."}
          </p>
        )}
      </div>
    </div>
  );
}
