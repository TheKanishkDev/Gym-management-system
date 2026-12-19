"use client";

import { useEffect, useRef, useState } from "react";
import {
  createArch3DScene,
  ZONE_LABELS,
  type Arch3DController,
  type EquipmentSpec,
  type TodKey,
} from "./arch-3d-scene";

type Props = {
  brandName: string;
  accentHex: string;
};

export function Arch3DFloorplan({ brandName, accentHex }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pinsRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<Arch3DController | null>(null);
  const brandInitRef = useRef(brandName);
  const accentInitRef = useRef(accentHex);

  const [tod, setTod] = useState<TodKey>("golden");
  const [spec, setSpec] = useState<EquipmentSpec | null>(null);
  const [camState, setCamState] = useState({
    mode: "bird" as "bird" | "tour" | "returning",
    activeIdx: -1,
    tag: "Zone 01",
    title: "SLED TURF TRACK",
    desc: "",
    camLabel: "ARCHVIZ 3D · DRAG TO ORBIT · CLICK EQUIPMENT",
    reelActive: false,
  });

  useEffect(() => {
    const stageEl = stageRef.current;
    const canvasEl = canvasRef.current;
    const pinsEl = pinsRef.current;
    if (!stageEl || !canvasEl || !pinsEl) return;

    const ctrl = createArch3DScene(
      stageEl,
      canvasEl,
      pinsEl,
      {
        onModeChange: setCamState,
        onTodChange: setTod,
        onShowSpec: setSpec,
      },
      brandInitRef.current,
      accentInitRef.current,
    );
    controllerRef.current = ctrl;

    const w = window as unknown as { updateArch3DBrand?: (n: string, h: string) => void };
    w.updateArch3DBrand = (n: string, h: string) => ctrl.updateBrand(n, h);

    return () => {
      delete w.updateArch3DBrand;
      ctrl.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.updateBrand(brandName, accentHex);
  }, [brandName, accentHex]);

  const inside = camState.mode === "tour";
  const isCad = tod === "cad";

  return (
    <section
      id="floorplan3d"
      className="relative scroll-mt-20 bg-obsidian border-t border-gold/15 py-20 sm:py-28 px-5 sm:px-10 lg:px-14"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-px bg-gold" />
              <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-gold">
                True 3D Architectural Fly-Through
              </span>
            </div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl tracking-[0.04em] leading-[0.94]">
              Tap any zone to fly inside
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-mist max-w-sm leading-relaxed">
            Drag to orbit the real 3D building, then tap any zone below—the same camera swoops smoothly down through the roof and travels end-to-end inside with zero cuts.
          </p>
        </div>

        <div className="relative rounded-3xl overflow-hidden border border-gold/25 bg-[#09090b] shadow-2xl">
          <div
            ref={stageRef}
            id="arch3dStage"
            className="relative aspect-[16/9] min-h-[440px] w-full overflow-hidden cursor-grab active:cursor-grabbing select-none"
          >
            <canvas ref={canvasRef} id="arch3dCanvas" className="w-full h-full block" />

            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse at center, transparent 58%, rgba(6,6,8,0.62) 100%)",
              }}
            />

            <div
              id="cinemaBarTop"
              className="cinema-bar pointer-events-none absolute top-0 inset-x-0 z-20 bg-black/95 border-b border-gold/15"
            />
            <div
              id="cinemaBarBot"
              className="cinema-bar pointer-events-none absolute bottom-0 inset-x-0 z-20 bg-black/95 border-t border-gold/15"
            />

            <div
              id="archCadBadges"
              className={`pointer-events-none absolute bottom-5 right-5 z-20 hidden sm:flex items-center gap-2 transition-opacity duration-400 font-mono text-[9px] tracking-[0.18em] uppercase text-gold ${
                isCad ? "opacity-100" : "opacity-0"
              }`}
            >
              <span className="glass-panel px-3 py-1 rounded-full border border-gold/40">
                4,200 SQ FT · CLEAR SPAN 5.6M
              </span>
              <span className="glass-panel px-3 py-1 rounded-full border border-gold/40">
                25M TURF · 3 POWER BAYS
              </span>
            </div>

            <div
              ref={pinsRef}
              id="arch3dPins"
              className="absolute inset-0 z-10 pointer-events-none transition-opacity duration-400"
            />

            <div className="absolute top-4 sm:top-6 inset-x-4 sm:inset-x-6 z-30 flex items-center justify-between gap-2 pointer-events-none">
              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  id="archReelBtn"
                  type="button"
                  onClick={() => controllerRef.current?.toggleReel()}
                  className="btn-gold rounded-full px-3.5 sm:px-4 py-2 font-mono text-[9px] sm:text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer shadow-lg"
                >
                  {camState.reelActive ? "■ Stop Reel" : "▶ Cinema Reel"}
                </button>
                <button
                  id="archBackBtn"
                  type="button"
                  onClick={() => controllerRef.current?.returnToBirdsEye()}
                  className={`btn-ghost rounded-full px-3.5 sm:px-4 py-2 font-mono text-[9px] sm:text-[10px] tracking-[0.18em] uppercase cursor-pointer transition-all duration-300 ${
                    inside ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                  }`}
                >
                  ← Bird’s-Eye
                </button>
                <button
                  id="archReplayBtn"
                  type="button"
                  onClick={() => controllerRef.current?.replayActive()}
                  className={`hidden sm:inline-flex glass-panel rounded-full px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] uppercase text-gold hover:bg-gold/15 cursor-pointer transition-all duration-300 ${
                    inside ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
                  }`}
                >
                  ↻ Replay
                </button>
              </div>

              <div className="flex items-center gap-2 pointer-events-auto">
                <div className="glass-panel rounded-full p-1 flex items-center gap-0.5 font-mono text-[9px] tracking-[0.15em] uppercase">
                  {(["dawn", "golden", "midnight", "cad"] as TodKey[]).map((key) => {
                    const active = tod === key;
                    const label =
                      key === "midnight" ? "Night" : key === "cad" ? "CAD" : key[0].toUpperCase() + key.slice(1);
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => controllerRef.current?.setTod(key)}
                        className={`px-2 sm:px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                          key === "cad" ? "border-l border-gold/20 ml-0.5" : ""
                        } ${
                          active
                            ? "bg-gold text-obsidian font-medium"
                            : key === "cad"
                              ? "text-gold hover:text-bone"
                              : "text-mist hover:text-bone"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
                <div className="hidden md:flex glass-panel rounded-full px-4 py-1.5 font-mono text-[9px] sm:text-[10px] tracking-[0.2em] uppercase text-gold items-center gap-2 pointer-events-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
                  <span id="archCamLabel">{camState.camLabel}</span>
                </div>
              </div>
            </div>

            <div
              id="archInsideHud"
              className={`absolute bottom-5 sm:bottom-7 left-5 sm:left-8 z-20 max-w-md pointer-events-none transition-opacity duration-500 ${
                inside ? "opacity-100" : "opacity-0"
              }`}
            >
              <div id="archZoneTag" className="font-mono text-[9px] tracking-[0.26em] uppercase text-gold mb-1">
                {camState.tag}
              </div>
              <h3
                id="archZoneTitle"
                className="font-display text-4xl sm:text-5xl leading-[0.9] tracking-[0.04em] text-bone drop-shadow-lg"
              >
                {camState.title}
              </h3>
              <p id="archZoneDesc" className="mt-1.5 text-xs text-bone/80 font-light leading-relaxed">
                {camState.desc}
              </p>
              <div className="mt-2 font-mono text-[9px] tracking-[0.18em] uppercase text-gold/80">
                Drag to look around · Click any machine for specs
              </div>
            </div>

            <div
              id="archSpecCard"
              className={`glass-panel absolute bottom-5 sm:bottom-7 right-5 sm:right-7 z-30 w-72 sm:w-80 rounded-2xl p-5 border border-gold/35 shadow-2xl transition-all duration-300 ${
                spec ? "opacity-100 pointer-events-auto translate-y-0" : "opacity-0 pointer-events-none translate-y-3"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div id="specCategory" className="font-mono text-[9px] tracking-[0.22em] uppercase text-gold">
                    {spec?.cat ?? "EQUIPMENT SPEC"}
                  </div>
                  <h4 id="specName" className="font-display text-2xl tracking-[0.04em] text-bone mt-0.5 leading-tight">
                    {spec?.name ?? "COMMERCIAL SMITH"}
                  </h4>
                </div>
                <button
                  type="button"
                  onClick={() => setSpec(null)}
                  className="text-mist hover:text-gold text-sm leading-none p-1 cursor-pointer"
                  aria-label="Close spec inspector"
                >
                  ✕
                </button>
              </div>
              <p id="specSummary" className="mt-2 text-[11px] text-bone/80 leading-relaxed">
                {spec?.summary ?? ""}
              </p>
              <div className="mt-3 pt-3 border-t border-gold/15 grid grid-cols-2 gap-2.5 font-mono text-[10px]">
                <div>
                  <div className="text-mist text-[8px] uppercase tracking-[0.18em]">Load / Rating</div>
                  <div id="specLoad" className="text-gold mt-0.5">
                    {spec?.load ?? ""}
                  </div>
                </div>
                <div>
                  <div className="text-mist text-[8px] uppercase tracking-[0.18em]">Primary Focus</div>
                  <div id="specMuscles" className="text-bone mt-0.5">
                    {spec?.muscles ?? ""}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-5 border-t border-gold/15 bg-obsidian/95 divide-x divide-gold/10"
            id="archZoneBar"
          >
            {ZONE_LABELS.map((z, idx) => (
              <button
                key={z.id}
                type="button"
                onClick={() => controllerRef.current?.flyInto(z.id)}
                className={`arch-fly-btn p-4 text-left hover:bg-gold/10 transition-colors cursor-pointer ${
                  idx === 4 ? "col-span-2 sm:col-span-1" : ""
                } ${camState.activeIdx === z.id && inside ? "bg-gold/15" : ""}`}
              >
                <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-gold">{z.eyebrow}</div>
                <div className="font-display text-xl tracking-[0.04em] mt-0.5">{z.title}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="reveal-up mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Architectural Floor", target: 4200, unit: "SQ FT" },
            { label: "Illuminated Sled Track", target: 25, unit: "METERS" },
            { label: "Pro Urethane Pairs", target: 60, unit: "KG MAX" },
            { label: "Power Smith Stations", target: 3, unit: "WALNUT BAYS" },
          ].map((stat) => (
            <div key={stat.label} className="glass-panel rounded-2xl p-5 border border-gold/15">
              <div className="font-mono text-[9px] tracking-[0.22em] uppercase text-mist">{stat.label}</div>
              <div className="font-display text-4xl sm:text-5xl text-gold mt-1">
                <span className="stat-count" data-target={stat.target}>
                  0
                </span>{" "}
                <span className="text-xl text-bone/70">{stat.unit}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
