"use client";

import { useEffect, useImperativeHandle, useRef, forwardRef } from "react";

export type CinemaStageHandle = {
  replay: () => void;
};

type Props = {
  brandName: string;
  onJumpToMap: () => void;
  onOpenTrial: () => void;
};

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

export const CinemaStage = forwardRef<CinemaStageHandle, Props>(function CinemaStage(
  { brandName, onJumpToMap, onOpenTrial },
  ref,
) {
  const stageRef = useRef<HTMLElement>(null);
  const worldRigRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const doorBeamRef = useRef<HTMLDivElement>(null);
  const openingCtaRef = useRef<HTMLDivElement>(null);
  const captionHudRef = useRef<HTMLDivElement>(null);
  const perfZoneCardRef = useRef<HTMLDivElement>(null);
  const bayStatusRef = useRef<HTMLSpanElement>(null);
  const bayPillRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const hudTimeRef = useRef<HTMLSpanElement>(null);
  const hudTitleRef = useRef<HTMLHeadingElement>(null);
  const hudSubRef = useRef<HTMLParagraphElement>(null);
  const scrubRef = useRef<HTMLInputElement>(null);
  const playIconRef = useRef<HTMLSpanElement>(null);
  const playLabelRef = useRef<HTMLSpanElement>(null);
  const mobileLabelRef = useRef<HTMLSpanElement>(null);
  const mobilePctRef = useRef<HTMLSpanElement>(null);
  const planeRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null, null]);
  const smithSweepRef = useRef<HTMLDivElement>(null);
  const smithLayerRefs = useRef<Record<string, HTMLImageElement | null>>({});
  const dustCanvasRef = useRef<HTMLCanvasElement>(null);
  const brandRef = useRef(brandName);
  const controlsRef = useRef<{
    replay: () => void;
    play: () => void;
    togglePlay: () => void;
  }>({
    replay: () => {},
    play: () => {},
    togglePlay: () => {},
  });

  useEffect(() => {
    brandRef.current = brandName;
  }, [brandName]);

  useImperativeHandle(ref, () => ({
    replay: () => controlsRef.current.replay(),
  }));

  useEffect(() => {
    const cinemaStage = stageRef.current;
    const worldRig = worldRigRef.current;
    const leftDoor = leftDoorRef.current;
    const rightDoor = rightDoorRef.current;
    const doorLightBeam = doorBeamRef.current;
    const openingCta = openingCtaRef.current;
    const captionHud = captionHudRef.current;
    const perfZoneCard = perfZoneCardRef.current;
    const bayStatusBadge = bayStatusRef.current;
    const hudTime = hudTimeRef.current;
    const hudTitle = hudTitleRef.current;
    const hudSub = hudSubRef.current;
    const scrub = scrubRef.current;
    const playIcon = playIconRef.current;
    const playLabel = playLabelRef.current;
    const mobileStageLabel = mobileLabelRef.current;
    const mobilePct = mobilePctRef.current;
    const smithSweep = smithSweepRef.current;
    const dustCanvas = dustCanvasRef.current;

    if (!cinemaStage || !worldRig || !leftDoor || !rightDoor || !doorLightBeam || !dustCanvas) return;
    const ctx = dustCanvas.getContext("2d");
    if (!ctx) return;

    const getChapters = () => [
      {
        at: 0.0,
        time: "05:30 · THE DOOR",
        title: `${brandRef.current}.`,
        sub: "Heavy bronze doors holding back the dawn. Scroll slowly or press Walk to enter.",
      },
      {
        at: 0.14,
        time: "06:17 · FIRST LIGHT",
        title: "TRAIN WITH PURPOSE.",
        sub: "Passing the threshold onto the sunlit turf corridor.",
      },
      {
        at: 0.26,
        time: "10:28 · STATION 01",
        title: "BAY ONE LOADING.",
        sub: "Left Smith station: chrome barbell racks into hooks, calibrated plates slide flush.",
      },
      {
        at: 0.4,
        time: "10:29 · STATION 02",
        title: "CENTER CALIBRATION.",
        sub: "Center station follows in sequence—barbell locked, plates gliding into place.",
      },
      {
        at: 0.53,
        time: "10:30 · STATION 03",
        title: "TRIPLE ALIGNMENT.",
        sub: "Right station completes the bay—all three Smith stations loaded and spotless.",
      },
      {
        at: 0.7,
        time: "16:04 · FREE WEIGHTS",
        title: "PURE FOCUS.",
        sub: "Custom knurled dumbbells, tinted mirrors, and warm architectural spotlights.",
      },
      {
        at: 0.83,
        time: "17:00 · CABLE ARENA",
        title: "PRECISION MOTION.",
        sub: "Dual pulley towers built for smooth, zero-compromise biomechanics.",
      },
      {
        at: 0.94,
        time: "20:58 · NIGHT CARDIO",
        title: "LAST SET.",
        sub: "Backlit curved treadmills where the evening ends on your terms.",
      },
    ];

    let targetP = 0;
    let currentP = 0;
    let autoPlaying = false;
    let mouseX = 0;
    let mouseY = 0;
    let camX = 0;
    let camY = 0;
    let lastChapterIdx = -1;
    let touchY: number | null = null;
    let rafId = 0;
    let dw = 0;
    let dh = 0;

    const syncPlayBtn = () => {
      if (playIcon) playIcon.textContent = autoPlaying ? "❚❚" : "▶";
      if (playLabel) playLabel.textContent = autoPlaying ? "Pause" : "Walk";
    };

    controlsRef.current = {
      replay: () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
        targetP = 0;
        currentP = 0;
        autoPlaying = true;
        syncPlayBtn();
      },
      play: () => {
        autoPlaying = true;
        syncPlayBtn();
      },
      togglePlay: () => {
        if (targetP >= 0.99) {
          targetP = 0;
          currentP = 0;
        }
        autoPlaying = !autoPlaying;
        syncPlayBtn();
      },
    };

    const onWheel = (e: WheelEvent) => {
      if (window.scrollY > 10) return;
      if ((e.deltaY > 0 && targetP < 0.999) || (e.deltaY < 0 && targetP > 0.001)) {
        e.preventDefault();
        autoPlaying = false;
        syncPlayBtn();
        targetP = clamp(targetP + e.deltaY * 0.00038, 0, 1);
      }
    };

    const onTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("button, input")) touchY = e.touches[0].clientY;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchY === null || window.scrollY > 10) return;
      const dy = touchY - e.touches[0].clientY;
      if ((dy > 0 && targetP < 0.999) || (dy < 0 && targetP > 0.001)) {
        autoPlaying = false;
        syncPlayBtn();
        targetP = clamp(targetP + dy * 0.0012, 0, 1);
        touchY = e.touches[0].clientY;
      }
    };

    const onTouchEnd = () => {
      touchY = null;
    };

    const onMouseMove = (e: MouseEvent) => {
      const r = cinemaStage.getBoundingClientRect();
      mouseX = ((e.clientX - r.left) / r.width - 0.5) * -2;
      mouseY = ((e.clientY - r.top) / r.height - 0.5) * -2;
    };

    const onMouseLeave = () => {
      mouseX = 0;
      mouseY = 0;
    };

    const onScrub = (e: Event) => {
      autoPlaying = false;
      syncPlayBtn();
      targetP = parseFloat((e.target as HTMLInputElement).value) / 1000;
    };

    const resizeDust = () => {
      dw = dustCanvas.width = cinemaStage.offsetWidth;
      dh = dustCanvas.height = cinemaStage.offsetHeight;
    };

    cinemaStage.addEventListener("wheel", onWheel, { passive: false });
    cinemaStage.addEventListener("touchstart", onTouchStart, { passive: true });
    cinemaStage.addEventListener("touchmove", onTouchMove, { passive: true });
    cinemaStage.addEventListener("touchend", onTouchEnd);
    cinemaStage.addEventListener("mousemove", onMouseMove);
    cinemaStage.addEventListener("mouseleave", onMouseLeave);
    scrub?.addEventListener("input", onScrub);
    window.addEventListener("resize", resizeDust);
    resizeDust();

    const motes = Array.from({ length: 42 }, () => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: Math.random() + 0.05,
      size: Math.random() * 1.6 + 0.5,
    }));

    const bayWindows = [
      { start: 0.27, barDone: 0.315, midDone: 0.355, fullDone: 0.39 },
      { start: 0.4, barDone: 0.445, midDone: 0.485, fullDone: 0.52 },
      { start: 0.53, barDone: 0.575, midDone: 0.615, fullDone: 0.645 },
    ];

    let lastTime = performance.now();
    const renderCinema = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (autoPlaying) {
        targetP = clamp(targetP + dt * 0.03, 0, 1);
        if (targetP >= 1) {
          autoPlaying = false;
          syncPlayBtn();
        }
      }

      const prevP = currentP;
      currentP += (targetP - currentP) * 0.065;
      const velocity = (currentP - prevP) / Math.max(0.008, dt);

      if (scrub) scrub.value = String(Math.round(currentP * 1000));
      if (mobilePct) mobilePct.textContent = `${Math.round(currentP * 100)}%`;

      camX += (mouseX - camX) * 0.06;
      camY += (mouseY - camY) * 0.06;
      const walkBob = Math.sin(currentP * Math.PI * 16) * Math.min(1, Math.abs(velocity) * 8) * 4.5;
      worldRig.style.transform = `translate3d(${(camX * 16).toFixed(2)}px, ${(camY * 10 + walkBob).toFixed(2)}px, 0)`;

      const doorEase = smoothstep(0.0, 0.18, currentP);
      const doorFade = 1 - smoothstep(0.13, 0.2, currentP);
      leftDoor.style.transform = `translate3d(${(-doorEase * 8).toFixed(2)}%, 0, ${(doorEase * 320).toFixed(1)}px) rotateY(${(-doorEase * 84).toFixed(2)}deg)`;
      rightDoor.style.transform = `translate3d(${(doorEase * 8).toFixed(2)}%, 0, ${(doorEase * 320).toFixed(1)}px) rotateY(${(doorEase * 84).toFixed(2)}deg)`;
      leftDoor.style.opacity = doorFade.toFixed(3);
      rightDoor.style.opacity = doorFade.toFixed(3);

      const beamOpen = smoothstep(0.01, 0.16, currentP);
      const beamFade = 1 - smoothstep(0.16, 0.26, currentP);
      doorLightBeam.style.width = `${6 + beamOpen * 600}px`;
      doorLightBeam.style.opacity = String((0.35 + beamOpen * 0.65) * beamFade);

      if (openingCta) {
        const ctaFade = 1 - smoothstep(0.01, 0.07, currentP);
        openingCta.style.opacity = ctaFade.toFixed(3);
        openingCta.style.pointerEvents = ctaFade > 0.2 ? "auto" : "none";
      }

      const cardIn = smoothstep(0.25, 0.3, currentP);
      const cardOut = 1 - smoothstep(0.63, 0.68, currentP);
      const cardVis = cardIn * cardOut;
      if (perfZoneCard) {
        perfZoneCard.style.opacity = cardVis.toFixed(3);
        perfZoneCard.style.transform = `translateX(${((1 - cardVis) * -22).toFixed(1)}px)`;
        perfZoneCard.style.pointerEvents = cardVis > 0.5 ? "auto" : "none";
      }

      if (captionHud) {
        const capFade = smoothstep(0.12, 0.19, currentP);
        captionHud.style.opacity = (capFade * (1 - cardVis * 0.45)).toFixed(3);
        captionHud.style.transform = `translate3d(0, ${(1 - capFade) * 14}px, 0)`;
      }

      let roomFloat = 0;
      if (currentP < 0.16) roomFloat = 0;
      else if (currentP < 0.26) roomFloat = smoothstep(0.16, 0.26, currentP);
      else if (currentP < 0.67) roomFloat = 1;
      else roomFloat = 1 + clamp((currentP - 0.67) / 0.33, 0, 1) * 3;

      planeRefs.current.forEach((plane, idx) => {
        if (!plane) return;
        const rel = roomFloat - idx;
        if (idx === 0 && currentP < 0.18) {
          plane.style.opacity = "1";
          plane.style.transform = `scale(${(1.02 + smoothstep(0, 0.22, currentP) * 0.12).toFixed(4)})`;
          plane.style.filter = "none";
          return;
        }
        if (idx === 1 && currentP >= 0.24 && currentP <= 0.69) {
          const dwellP = clamp((currentP - 0.26) / 0.41, 0, 1);
          const inFade = smoothstep(0.2, 0.26, currentP);
          const outFade = 1 - smoothstep(0.66, 0.72, currentP);
          const sScale = 1.03 + dwellP * 0.08;
          const panFollow = (0.5 - dwellP) * 24;
          plane.style.opacity = (inFade * outFade).toFixed(3);
          plane.style.transform = `translate3d(${panFollow.toFixed(2)}px, 0, 0) scale(${sScale.toFixed(4)})`;
          plane.style.filter = "none";
          return;
        }
        const opacity = clamp(1 - Math.abs(rel) * 1.12, 0, 1);
        const smoothOp = opacity * opacity * (3 - 2 * opacity);
        const scale = 1.1 + rel * 0.22;
        const blurPx = rel > 0.38 ? (rel - 0.38) * 5 : 0;
        plane.style.opacity = smoothOp.toFixed(3);
        plane.style.transform = `translate3d(${(rel * -16).toFixed(2)}px, 0, 0) scale(${clamp(scale, 0.94, 1.38).toFixed(4)})`;
        plane.style.filter = blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : "none";
      });

      let activeBay = 0;
      bayWindows.forEach((w, idx) => {
        const elBar = smithLayerRefs.current[`smith-${idx}-bar`];
        const elMid = smithLayerRefs.current[`smith-${idx}-mid`];
        const elDone = smithLayerRefs.current[`smith-${idx}-done`];
        const pBar = smoothstep(w.start, w.barDone, currentP);
        const pMid = smoothstep(w.barDone, w.midDone, currentP);
        const pDone = smoothstep(w.midDone, w.fullDone, currentP);
        if (elBar) elBar.style.opacity = (pBar * (1 - pMid)).toFixed(3);
        if (elMid) elMid.style.opacity = (pMid * (1 - pDone)).toFixed(3);
        if (elDone) elDone.style.opacity = pDone.toFixed(3);

        if (currentP >= w.start) activeBay = idx + 1;
        const pill = bayPillRefs.current[idx];
        if (pill) {
          if (pDone > 0.9) {
            pill.className = "rounded-lg border border-gold bg-gold text-obsidian font-semibold p-2 text-center transition-all";
          } else if (pBar > 0.05) {
            pill.className = "rounded-lg border border-gold/70 bg-gold/20 text-gold p-2 text-center transition-all";
          } else {
            pill.className = "rounded-lg border border-gold/20 bg-obsidian/60 text-mist p-2 text-center transition-all";
          }
        }
      });

      if (bayStatusBadge) {
        bayStatusBadge.textContent =
          activeBay >= 3 && currentP > 0.63 ? "ALL 3 LOADED" : `BAY 0${Math.max(1, activeBay)} / 03`;
      }

      if (smithSweep) {
        const sp = clamp((currentP - 0.27) / 0.38, 0, 1);
        smithSweep.style.opacity = (Math.sin(sp * Math.PI) * 0.85).toFixed(3);
        smithSweep.style.transform = `translateX(${(-100 + sp * 200).toFixed(1)}%)`;
      }

      const chapters = getChapters();
      let chIdx = 0;
      for (let i = chapters.length - 1; i >= 0; i--) {
        if (currentP >= chapters[i].at) {
          chIdx = i;
          break;
        }
      }
      if (chIdx !== lastChapterIdx || chIdx === 0) {
        lastChapterIdx = chIdx;
        if (hudTime) hudTime.textContent = chapters[chIdx].time;
        if (hudTitle) hudTitle.textContent = chapters[chIdx].title;
        if (hudSub) hudSub.textContent = chapters[chIdx].sub;
        if (mobileStageLabel) mobileStageLabel.textContent = chapters[chIdx].time;
      }

      ctx.clearRect(0, 0, dw, dh);
      const speedZ = 0.025 + Math.abs(velocity) * 2.0;
      for (const m of motes) {
        m.z -= speedZ * dt * (velocity < -0.02 ? -1 : 1);
        if (m.z <= 0.04) {
          m.z = 1.05;
          m.x = (Math.random() - 0.5) * 2;
          m.y = (Math.random() - 0.5) * 2;
        }
        if (m.z > 1.08) m.z = 0.06;
        const sx = (m.x / m.z) * (dw * 0.45) + dw * 0.5;
        const sy = (m.y / m.z) * (dh * 0.45) + dh * 0.5;
        if (sx >= 0 && sx <= dw && sy >= 0 && sy <= dh) {
          ctx.beginPath();
          ctx.arc(sx, sy, m.size * (1.2 - m.z * 0.6), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(240, 214, 160, ${((1 - m.z) * 0.38).toFixed(3)})`;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(renderCinema);
    };

    rafId = requestAnimationFrame(renderCinema);

    return () => {
      cancelAnimationFrame(rafId);
      cinemaStage.removeEventListener("wheel", onWheel);
      cinemaStage.removeEventListener("touchstart", onTouchStart);
      cinemaStage.removeEventListener("touchmove", onTouchMove);
      cinemaStage.removeEventListener("touchend", onTouchEnd);
      cinemaStage.removeEventListener("mousemove", onMouseMove);
      cinemaStage.removeEventListener("mouseleave", onMouseLeave);
      scrub?.removeEventListener("input", onScrub);
      window.removeEventListener("resize", resizeDust);
    };
  }, []);

  const mid = Math.ceil(brandName.length / 2);
  const leftText = brandName.slice(0, mid);
  const rightText = brandName.slice(mid) || " ";

  return (
    <section id="cinemaStage" ref={stageRef}>
      <div className="grain" />

      <div id="worldRig" ref={worldRigRef}>
        <div
          className="room-plane"
          id="plane-0"
          ref={(el) => {
            planeRefs.current[0] = el;
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/room-01-first-light-corridor.png" alt="First Light Turf Corridor" />
        </div>

        <div
          className="room-plane"
          id="plane-1"
          ref={(el) => {
            planeRefs.current[1] = el;
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/smith-01-empty-floor.png" alt="Strength Bay - Empty Smith Machines" className="absolute inset-0 w-full h-full object-cover" />
          {[
            { idx: 0, clip: "inset(0 65.5% 0 0)" },
            { idx: 1, clip: "inset(0 34.5% 0 34.5%)" },
            { idx: 2, clip: "inset(0 0 0 65.5%)" },
          ].map(({ idx, clip }) => (
            <div key={idx}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={(el) => {
                  smithLayerRefs.current[`smith-${idx}-bar`] = el;
                }}
                src="/assets/smith-02-barbells-racked.png"
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                style={{ clipPath: clip, opacity: 0 }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={(el) => {
                  smithLayerRefs.current[`smith-${idx}-mid`] = el;
                }}
                src="/assets/smith-03-plates-sliding.png"
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                style={{ clipPath: clip, opacity: 0 }}
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={(el) => {
                  smithLayerRefs.current[`smith-${idx}-done`] = el;
                }}
                src="/assets/smith-04-fully-loaded.png"
                alt=""
                className="absolute inset-0 w-full h-full object-cover"
                style={{ clipPath: clip, opacity: 0 }}
              />
            </div>
          ))}
          <div
            ref={smithSweepRef}
            id="smithSweep"
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "linear-gradient(102deg, transparent 36%, rgba(242,215,160,0.18) 50%, transparent 64%)",
              transform: "translateX(-100%)",
              mixBlendMode: "screen",
              opacity: 0,
            }}
          />
        </div>

        <div
          className="room-plane"
          id="plane-2"
          ref={(el) => {
            planeRefs.current[2] = el;
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/room-03-free-weights-wall.png" alt="Free Weights Room" />
        </div>
        <div
          className="room-plane"
          id="plane-3"
          ref={(el) => {
            planeRefs.current[3] = el;
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/room-04-cable-arena.png" alt="Cable Crossover Arena" />
        </div>
        <div
          className="room-plane"
          id="plane-4"
          ref={(el) => {
            planeRefs.current[4] = el;
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/room-05-night-cardio.png" alt="Night Conditioning Lane" />
        </div>
      </div>

      <canvas ref={dustCanvasRef} id="dustCanvas" className="absolute inset-0 w-full h-full pointer-events-none z-10" />
      <div className="cinema-vignette" />
      <div ref={doorBeamRef} id="doorLightBeam" />

      <div id="doorwayPerspective">
        <div ref={leftDoorRef} id="leftDoor" className="hinged-door flex items-center justify-end">
          <div className="door-bevel" />
          <div className="relative z-10 flex items-center pr-3 sm:pr-6">
            <span className="font-display text-[17vw] sm:text-[13vw] lg:text-[11vw] leading-none tracking-[0.14em] text-gold drop-shadow-[0_12px_36px_rgba(0,0,0,0.95)] select-none">
              {leftText}
            </span>
            <div className="door-bar ml-3 sm:ml-6" />
          </div>
        </div>
        <div ref={rightDoorRef} id="rightDoor" className="hinged-door flex items-center justify-start">
          <div className="door-bevel" />
          <div className="relative z-10 flex items-center pl-3 sm:pl-6">
            <div className="door-bar mr-3 sm:mr-6" />
            <span className="font-display text-[17vw] sm:text-[13vw] lg:text-[11vw] leading-none tracking-[0.14em] text-gold drop-shadow-[0_12px_36px_rgba(0,0,0,0.95)] select-none">
              {rightText}
            </span>
          </div>
        </div>
      </div>

      <div
        ref={perfZoneCardRef}
        id="perfZoneCard"
        className="glass-panel absolute left-5 sm:left-10 lg:left-14 top-24 sm:top-28 z-30 w-[calc(100%-2.5rem)] max-w-sm rounded-2xl p-6 pointer-events-none transition-all duration-300"
        style={{ opacity: 0, transform: "translateX(-24px)" }}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-mono text-[9px] tracking-[0.28em] uppercase text-gold">Performance Zone</span>
          <span
            ref={bayStatusRef}
            id="bayStatusBadge"
            className="font-mono text-[9px] tracking-[0.2em] uppercase px-2.5 py-0.5 rounded-full bg-gold/15 text-gold border border-gold/30"
          >
            Bay 01 / 03
          </span>
        </div>
        <h3 className="font-display text-4xl tracking-[0.06em] leading-none text-bone">CALIBRATED SMITH BAY</h3>
        <p className="mt-2.5 text-xs text-bone/80 leading-relaxed">
          Three walnut-anchored Olympic bays with precision-knurled steel barbells and calibrated bumper plates preparing sequentially.
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-[9px] uppercase">
          {["01 Left", "02 Center", "03 Right"].map((label, idx) => (
            <div
              key={label}
              ref={(el) => {
                bayPillRefs.current[idx] = el;
              }}
              className="rounded-lg border border-gold/20 bg-obsidian/60 p-2 text-center text-mist transition-all"
            >
              {label}
            </div>
          ))}
        </div>
        <div className="mt-5 flex gap-2.5 pointer-events-auto">
          <button
            type="button"
            onClick={onJumpToMap}
            className="flex-1 btn-gold rounded-full py-2.5 font-mono text-[9px] font-medium tracking-[0.18em] uppercase cursor-pointer"
          >
            3D Floorplan
          </button>
          <button
            type="button"
            onClick={onOpenTrial}
            className="flex-1 btn-ghost rounded-full py-2.5 font-mono text-[9px] tracking-[0.18em] uppercase cursor-pointer"
          >
            Book Trial
          </button>
        </div>
      </div>

      <div
        ref={openingCtaRef}
        id="openingCta"
        className="absolute bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-2.5 text-center transition-opacity duration-300"
      >
        <div className="font-mono text-[10px] tracking-[0.34em] uppercase text-gold/90">Your Gym Deserves More</div>
        <button
          id="walkInBtn"
          type="button"
          onClick={() => controlsRef.current.play()}
          className="btn-gold rounded-full px-8 py-3.5 font-mono text-[11px] font-medium tracking-[0.22em] uppercase cursor-pointer shadow-2xl flex items-center gap-2.5"
        >
          <span>Open Doors &amp; Walk In</span>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14" />
            <path d="m12 5 7 7-7 7" />
          </svg>
        </button>
        <span className="font-mono text-[9px] tracking-[0.24em] uppercase text-bone/75">
          Scroll slowly forward or drag the timeline
        </span>
      </div>

      <div
        ref={captionHudRef}
        id="captionHud"
        className="absolute bottom-24 left-5 sm:left-10 lg:left-14 z-30 max-w-lg pointer-events-none"
        style={{ opacity: 0 }}
      >
        <div className="flex items-center gap-2.5 mb-2">
          <span className="w-7 h-px bg-gold" />
          <span ref={hudTimeRef} id="hudTime" className="font-mono text-[10px] tracking-[0.26em] uppercase text-gold drop-shadow">
            05:30 · THE DOOR
          </span>
        </div>
        <h1
          ref={hudTitleRef}
          id="hudTitle"
          className="font-display text-5xl sm:text-7xl leading-[0.9] tracking-[0.04em] text-bone drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)]"
        >
          {brandName}.
        </h1>
        <p
          ref={hudSubRef}
          id="hudSub"
          className="mt-2 text-xs sm:text-sm text-bone/85 font-light leading-relaxed max-w-md drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]"
        />
      </div>

      <div className="absolute bottom-4 sm:bottom-6 inset-x-5 sm:inset-x-10 lg:inset-x-14 z-40 flex items-center gap-3 sm:gap-5">
        <button
          id="playPauseBtn"
          type="button"
          onClick={() => controlsRef.current.togglePlay()}
          className="btn-ghost rounded-full px-3.5 py-2 font-mono text-[10px] tracking-[0.18em] uppercase cursor-pointer shrink-0 flex items-center gap-1.5"
        >
          <span ref={playIconRef} id="playIcon">
            ▶
          </span>
          <span ref={playLabelRef} id="playLabel" className="hidden sm:inline">
            Walk
          </span>
        </button>

        <div className="flex-1 flex flex-col gap-1.5">
          <input
            ref={scrubRef}
            id="cinemaScrub"
            type="range"
            min="0"
            max="1000"
            defaultValue="0"
            className="cinema-scrub"
            aria-label="Walkthrough camera timeline"
          />
          <div className="flex justify-between font-mono text-[9px] tracking-[0.16em] uppercase text-bone/60">
            <span className="hidden sm:inline">01 Door</span>
            <span className="hidden sm:inline">02 First Light</span>
            <span className="hidden sm:inline">03 Smith Bay</span>
            <span className="hidden sm:inline">04 Weights</span>
            <span className="hidden sm:inline">05 Cables</span>
            <span className="hidden sm:inline">06 Night</span>
            <span ref={mobileLabelRef} className="sm:hidden">
              05:30 · THE DOOR
            </span>
            <span ref={mobilePctRef} className="sm:hidden text-gold">
              0%
            </span>
          </div>
        </div>

        <button
          id="skipToMapBtn"
          type="button"
          onClick={onJumpToMap}
          className="btn-ghost rounded-full px-3.5 py-2 font-mono text-[10px] tracking-[0.16em] uppercase cursor-pointer shrink-0"
        >
          3D Map ↓
        </button>
      </div>
    </section>
  );
});
