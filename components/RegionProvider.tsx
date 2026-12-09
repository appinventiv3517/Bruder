"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Region, RegionId, regionById } from "@/lib/data";
import { detectRegion } from "@/lib/regions";

interface Ctx {
  region: Region;
  setRegion: (id: RegionId) => void;
  /** True when the region was detected, not chosen, and the visitor has not yet confirmed it. */
  detected: boolean;
  confirm: () => void;
}

const RegionContext = createContext<Ctx>({ region: regionById("au"), setRegion: () => {}, detected: false, confirm: () => {} });

const KEY = "bruder-proto-region";

/**
 * `quiet`: serve the detected region without the "based on your time zone"
 * notice under the header (the home-only review build, where it could never
 * be dismissed).
 */
export function RegionProvider({ children, quiet = false }: { children: ReactNode; quiet?: boolean }) {
  const [id, setId] = useState<RegionId>("au");
  const [detected, setDetected] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY) as RegionId | null;
    if (saved) setId(saved);
    else {
      // Serve the detected region straight away; never block or redirect.
      setId(detectRegion());
      setDetected(!quiet);
    }
  }, [quiet]);

  const setRegion = (next: RegionId) => {
    setId(next);
    setDetected(false);
    window.localStorage.setItem(KEY, next);
  };
  const confirm = () => setRegion(id);

  return <RegionContext.Provider value={{ region: regionById(id), setRegion, detected, confirm }}>{children}</RegionContext.Provider>;
}

export const useRegion = () => useContext(RegionContext);
