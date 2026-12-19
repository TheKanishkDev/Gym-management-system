"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { cinemaAudio } from "./cinema-audio";

type BrandContextValue = {
  brandName: string;
  city: string;
  accentHex: string;
  brandInitials: string;
  soundOn: boolean;
  toastMessage: string | null;
  applyBrand: (name: string, city: string, accentHex: string) => void;
  toggleSound: () => void;
  showToast: (msg: string) => void;
};

const Context = createContext<BrandContextValue | null>(null);

export function getBrandInitials(name: string): string {
  const clean = (name || "IRONHAUS").trim().toUpperCase();
  if (clean === "IRONHAUS") return "IH";
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length > 1) return `${words[0][0]}${words[1][0]}`;
  return clean.slice(0, 2) || "IH";
}

export function BrandProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [brandName, setBrandName] = useState("IRONHAUS");
  const [city, setCity] = useState("Mumbai");
  const [accentHex, setAccentHex] = useState("#e0c28c");
  const [soundOn, setSoundOn] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastTimer, setToastTimer] = useState<number | null>(null);

  const showToast = useCallback(
    (msg: string) => {
      setToastMessage(msg);
      if (toastTimer !== null) window.clearTimeout(toastTimer);
      const t = window.setTimeout(() => setToastMessage(null), 2400);
      setToastTimer(t);
    },
    [toastTimer],
  );

  const applyBrand = useCallback((name: string, nextCity: string, nextAccent: string) => {
    const cleanName = name.trim().toUpperCase() || "IRONHAUS";
    const cleanCity = nextCity.trim() || "Mumbai";
    const cleanAccent = nextAccent || "#e0c28c";
    setBrandName(cleanName);
    setCity(cleanCity);
    setAccentHex(cleanAccent);
    if (typeof document !== "undefined") {
      document.title = `${cleanName} · Flagship 3D Architectural Gym`;
      document.documentElement.style.setProperty("--iron-accent", cleanAccent);
    }
    const w = window as unknown as { updateArch3DBrand?: (n: string, h: string) => void };
    if (typeof w.updateArch3DBrand === "function") {
      w.updateArch3DBrand(cleanName, cleanAccent);
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn(cinemaAudio.toggle());
  }, []);

  const brandInitials = useMemo(() => getBrandInitials(brandName), [brandName]);

  const value = useMemo(
    () => ({
      brandName,
      city,
      accentHex,
      brandInitials,
      soundOn,
      toastMessage,
      applyBrand,
      toggleSound,
      showToast,
    }),
    [brandName, city, accentHex, brandInitials, soundOn, toastMessage, applyBrand, toggleSound, showToast],
  );

  return (
    <Context.Provider value={value}>
      {children}
      <div
        id="toast"
        role="status"
        aria-live="polite"
        className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-[120] bg-charcoal border border-gold/50 text-bone px-5 py-2.5 rounded-full font-mono text-[10px] tracking-[0.14em] transition-all duration-300 pointer-events-none ${
          toastMessage ? "opacity-100" : "opacity-0"
        }`}
      >
        {toastMessage ?? ""}
      </div>
    </Context.Provider>
  );
}

export function useBrand(): BrandContextValue {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("useBrand requires BrandProvider");
  return ctx;
}
