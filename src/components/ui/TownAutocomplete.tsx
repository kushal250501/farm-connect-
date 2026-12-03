"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin } from "lucide-react";
import { DORDOGNE_TOWNS } from "@/lib/dordogne-towns";
import { DEFAULT_MAP_CENTER } from "@/lib/maps/config";
import { cn } from "@/lib/utils";

export interface TownSelection {
  name: string;
  lat: number;
  lng: number;
}

export default function TownAutocomplete({
  value,
  onSelect,
  error,
}: {
  value: TownSelection | null;
  onSelect: (town: TownSelection | null) => void;
  error?: string;
}) {
  const [query, setQuery] = useState(value?.name ?? "");
  const [prevValueName, setPrevValueName] = useState(value?.name ?? "");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  if ((value?.name ?? "") !== prevValueName) {
    setPrevValueName(value?.name ?? "");
    setQuery(value?.name ?? "");
  }

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DORDOGNE_TOWNS.slice(0, 8);
    return DORDOGNE_TOWNS.filter((t) => t.name.toLowerCase().includes(q)).slice(0, 8);
  }, [query]);

  const exactMatch = matches.find(
    (t) => t.name.toLowerCase() === query.trim().toLowerCase()
  );
  const showCustomOption = query.trim().length > 1 && !exactMatch;

  function selectTown(town: TownSelection) {
    onSelect(town);
    setQuery(town.name);
    setOpen(false);
  }

  function selectCustom() {
    const name = query.trim();
    if (!name) return;
    onSelect({ name, ...DEFAULT_MAP_CENTER });
    setOpen(false);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    const optionCount = matches.length + (showCustomOption ? 1 : 0);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setHighlight((h) => Math.min(h + 1, optionCount - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlight < matches.length && matches[highlight]) {
        selectTown(matches[highlight]);
      } else if (showCustomOption) {
        selectCustom();
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setHighlight(0);
          setOpen(true);
          if (onSelect && value) onSelect(null);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        className="input"
        placeholder="Start typing your nearest town..."
        autoComplete="off"
      />
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}

      {open && (matches.length > 0 || showCustomOption) && (
        <ul className="absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-xl border border-border bg-card p-1 shadow-soft-lg">
          {matches.map((town, i) => (
            <li key={town.name}>
              <button
                type="button"
                onClick={() => selectTown(town)}
                onMouseEnter={() => setHighlight(i)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm",
                  highlight === i ? "bg-primary/10 text-primary" : "hover:bg-muted"
                )}
              >
                <MapPin size={13} className="shrink-0" />
                {town.name}
              </button>
            </li>
          ))}
          {showCustomOption && (
            <li>
              <button
                type="button"
                onClick={selectCustom}
                onMouseEnter={() => setHighlight(matches.length)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-muted-foreground",
                  highlight === matches.length ? "bg-primary/10 text-primary" : "hover:bg-muted"
                )}
              >
                Use &ldquo;{query.trim()}&rdquo; as a custom location
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
