"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { Region, RegionId, regionById } from "@/lib/data";

interface Ctx {
  region: Region;
  setRegion: (id: RegionId) => void;
}

const RegionContext = createContext<Ctx>({ region: regionById("au"), setRegion: () => {} });

const KEY = "bruder-proto-region";

export function RegionProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<RegionId>("au");

  useEffect(() => {
    const saved = window.localStorage.getItem(KEY) as RegionId | null;
    if (saved) setId(saved);
  }, []);

  const setRegion = (next: RegionId) => {
    setId(next);
    window.localStorage.setItem(KEY, next);
  };

  return <RegionContext.Provider value={{ region: regionById(id), setRegion }}>{children}</RegionContext.Provider>;
}

export const useRegion = () => useContext(RegionContext);
