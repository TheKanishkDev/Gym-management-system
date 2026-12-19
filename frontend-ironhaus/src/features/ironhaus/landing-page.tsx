"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { demoAccounts } from "@/lib/demo/accounts";
import { demoPlans } from "@/lib/demo/seed";
import type { DemoPlanId, DemoRole } from "@/lib/demo/types";
import { useAuth, demoRolePath } from "@/features/auth/auth-provider";
import { useDemoData } from "@/features/demo/data-provider";
import { useBrand } from "./brand-context";
import { CinemaStage, type CinemaStageHandle } from "./cinema-stage";
import { Arch3DFloorplan } from "./arch-3d-floorplan";

const GOALS = {
  size: {
    label: "Build muscle",
    title: "SIZE BLOCK",
    cadence: "4–5× / WEEK",
    desc: "Progressive hypertrophy overload, 4 to 5 sessions a week, with splits set by your coach.",
    m: ["Form & neural base", "+15% volume load", "+2–3 kg lean mass"],
  },
  shred: {
    label: "Lose fat",
    title: "SHRED PROTOCOL",
    cadence: "4× / WEEK",
    desc: "Strength circuits paired with metabolic turf conditioning and sustainable weekly targets.",
    m: ["Metabolic reset", "Turf sled engine", "-4 to 6 kg fat loss"],
  },
  strength: {
    label: "Get stronger",
    title: "PEAK STRENGTH",
    cadence: "3–4× / WEEK",
    desc: "Barbell-anchored squat, bench, deadlift, and press progression.",
    m: ["Bar path & bracing", "85% 1RM triples", "+15–25% Big-3 PR"],
  },
  foundation: {
    label: "Start from zero",
    title: "FOUNDATION BLOCK",
    cadence: "3× / WEEK",
    desc: "Calm, beginner-first coaching covering core lifts and machine form.",
    m: ["Zero-ego onboarding", "Full machine mastery", "Confident solo lift"],
  },
} as const;

type GoalKey = keyof typeof GOALS;

const TIMES = [
  { value: "Early morning (5:30 – 8 AM)", label: "Early morning" },
  { value: "Midday (12 – 4 PM)", label: "Midday" },
  { value: "Evening (6 – 10 PM)", label: "Evening" },
];

const TIMETABLE = [
  { id: "t1", dayType: "weekday", time: "06:30", title: "Iron Foundations", focus: "Barbell & Compound Strength", coach: "Head Coach" },
  { id: "t2", dayType: "weekday", time: "07:45", title: "Metabolic Turf", focus: "Sleds, Ergs & Conditioning", coach: "Conditioning Coach" },
  { id: "t3", dayType: "weekday", time: "18:00", title: "Hypertrophy Lab", focus: "Volume & Precision Machines", coach: "Hypertrophy Specialist" },
  { id: "t4", dayType: "weekday", time: "19:30", title: "Heavy Lifting Lab", focus: "Squat, Press & Deadlifts", coach: "Head Coach" },
  { id: "t5", dayType: "weekend", time: "08:00", title: "Saturday Engine", focus: "Partner Conditioning", coach: "Conditioning Coach" },
  { id: "t6", dayType: "weekend", time: "09:30", title: "Mobility & Core", focus: "Recovery & Stability", coach: "Conditioning Coach" },
];

const ACCENT_SWATCHES = [
  { hex: "#dcc08e", label: "Gold" },
  { hex: "#e05a4f", label: "Crimson" },
  { hex: "#6fa8dc", label: "Titanium" },
  { hex: "#4ec48b", label: "Emerald" },
];

export function IronHausLandingPage() {
  const router = useRouter();
  const cinemaRef = useRef<CinemaStageHandle>(null);
  const { brandName, city, accentHex, soundOn, applyBrand, toggleSound, showToast } = useBrand();
  const { startDemoSession } = useAuth();
  const { updateSettings } = useDemoData();

  const [goal, setGoal] = useState<GoalKey>("size");
  const [preferredTime, setPreferredTime] = useState(TIMES[0].value);
  const [planId, setPlanId] = useState<DemoPlanId>("pro");
  const [memberName, setMemberName] = useState("");
  const [scheduleFilter, setScheduleFilter] = useState<"all" | "weekday" | "weekend">("all");
  const [reserved, setReserved] = useState<string[]>([]);

  const [bookingOpen, setBookingOpen] = useState(false);
  const [modalName, setModalName] = useState("");
  const [rebrandOpen, setRebrandOpen] = useState(false);
  const [draftBrand, setDraftBrand] = useState(brandName);
  const [draftCity, setDraftCity] = useState(city);
  const [draftAccent, setDraftAccent] = useState(accentHex);
  const [roiCount, setRoiCount] = useState(4);

  const selectedGoal = GOALS[goal];
  const selectedPlan = demoPlans.find((p) => p.id === planId) ?? demoPlans[1];
  const roiRev = roiCount * 18000;
  const roiDays = Math.max(4, Math.round((60000 / roiRev) * 30));

  useEffect(() => {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          en.target.classList.add("in-view");
          en.target.querySelectorAll<HTMLElement>(".stat-count").forEach((sc) => {
            if (sc.dataset.done) return;
            sc.dataset.done = "1";
            const target = parseInt(sc.dataset.target ?? "0", 10) || 0;
            const t0 = performance.now();
            const step = (now: number) => {
              const p = Math.min(1, (now - t0) / 1100);
              const eased = 1 - Math.pow(1 - p, 3);
              sc.textContent = Math.round(target * eased).toLocaleString("en-IN");
              if (p < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
          revObs.unobserve(en.target);
        });
      },
      { threshold: 0.14 },
    );

    document.querySelectorAll(".reveal-up").forEach((el) => revObs.observe(el));

    // Subtle magnetic cursor pull on primary gold buttons
    const cleanups: (() => void)[] = [];
    document.querySelectorAll<HTMLElement>(".btn-gold").forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      };
      const onLeave = () => {
        btn.style.transform = "translate(0px, 0px)";
      };
      btn.addEventListener("mousemove", onMove);
      btn.addEventListener("mouseleave", onLeave);
      cleanups.push(() => {
        btn.removeEventListener("mousemove", onMove);
        btn.removeEventListener("mouseleave", onLeave);
      });
    });

    return () => {
      revObs.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, []);

  const openTrialModal = (overridePlan?: DemoPlanId) => {
    if (overridePlan) setPlanId(overridePlan);
    setModalName(memberName);
    setBookingOpen(true);
  };

  const launchDemoRole = (role: DemoRole) => {
    const account = demoAccounts.find((a) => a.role === role);
    if (!account) {
      router.push("/login");
      return;
    }
    startDemoSession({
      kind: "demo",
      userId: account.email,
      email: account.email,
      name: account.name,
      role: account.role,
      trainerId: account.trainerId,
      memberId: account.memberId,
    });
    router.push(demoRolePath(role));
  };

  const handleTiltMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const card = e.currentTarget;
    const r = card.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rotY = (px - 0.5) * 14;
    const rotX = (0.5 - py) * 12;
    card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
    card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
    card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-6px)`;
  };

  const handleTiltLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    e.currentTarget.style.transform = "rotateX(0deg) rotateY(0deg) translateY(0px)";
  };

  const jumpToMap = () => {
    document.getElementById("floorplan3d")?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleReserve = (id: string) => {
    setReserved((prev) => {
      if (prev.includes(id)) {
        showToast("Hold removed");
        return prev.filter((item) => item !== id);
      }
      showToast("Spot reserved ✓");
      return [...prev, id];
    });
  };

  const handleApplyRebrand = () => {
    applyBrand(draftBrand, draftCity, draftAccent);
    updateSettings({
      gymName: draftBrand.trim().toUpperCase() || "IRONHAUS",
      city: draftCity.trim() || "Mumbai",
      accentHex: draftAccent,
    });
    setRebrandOpen(false);
    showToast(`Live pitch & 3D wall sign updated to ${(draftBrand.trim() || "IRONHAUS").toUpperCase()}`);
  };

  return (
    <div className="bg-obsidian text-bone">
      {/* Sleek Floating Frosted-Glass Header */}
      <header className="fixed top-3 inset-x-3 sm:inset-x-6 lg:inset-x-10 z-50 rounded-full bg-obsidian/65 backdrop-blur-xl border border-gold/20 shadow-2xl">
        <div className="px-5 sm:px-7 h-14 flex items-center justify-between gap-4">
          <a href="#cinemaStage" className="flex items-center gap-2.5 shrink-0">
            <svg className="w-4 h-4 text-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 21 12 12 22 3 12 12 2" />
              <polygon points="12 7 16 12 12 17 8 12 12 7" fill="currentColor" stroke="none" />
            </svg>
            <span id="headerBrand" className="font-display text-2xl tracking-[0.2em] leading-none pt-0.5">
              {brandName}
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-6 xl:gap-7 font-mono text-[10px] tracking-[0.2em] uppercase text-bone/75 whitespace-nowrap">
            <a href="#cinemaStage" className="hover:text-gold transition-colors">
              Walkthrough
            </a>
            <a href="#floorplan3d" className="hover:text-gold transition-colors">
              3D Floorplan
            </a>
            <a href="#memberships" className="hover:text-gold transition-colors">
              Memberships
            </a>
            <a href="#planner" className="hover:text-gold transition-colors">
              Planner
            </a>
            <a href="#timetable" className="hover:text-gold transition-colors">
              Timetable
            </a>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              id="soundToggleBtn"
              type="button"
              onClick={toggleSound}
              className={`inline-flex items-center gap-1.5 glass-panel rounded-full px-3 py-1.5 font-mono text-[9px] sm:text-[10px] tracking-[0.16em] uppercase transition-colors cursor-pointer ${
                soundOn ? "border-gold/50 text-gold" : "text-mist hover:text-gold"
              }`}
              title="Toggle Cinema Sound Design"
            >
              <span
                id="soundDot"
                className={`w-1.5 h-1.5 rounded-full ${soundOn ? "bg-gold pulse-dot" : "bg-mist/40"}`}
              />
              <span id="soundLabel">{soundOn ? "Sound On" : "Sound Off"}</span>
            </button>
            <button
              id="headerRebrandBtn"
              type="button"
              onClick={() => {
                setDraftBrand(brandName);
                setDraftCity(city);
                setDraftAccent(accentHex);
                setRebrandOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.16em] uppercase text-gold/85 hover:text-gold transition-colors cursor-pointer px-2.5 py-1.5"
            >
              <span>Rebrand Pitch</span>
            </button>
            <Link
              id="openPortalBtn"
              href="/login"
              className="btn-ghost rounded-full px-3.5 sm:px-4 py-2 font-mono text-[10px] tracking-[0.18em] uppercase cursor-pointer"
            >
              Sign In →
            </Link>
            <button
              id="openTrialBtn"
              type="button"
              onClick={() => openTrialModal()}
              className="btn-gold rounded-full px-4 sm:px-5 py-2 font-mono text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer"
            >
              Get Free Trial
            </button>
          </div>
        </div>
      </header>

      {/* 1. Hinged-Door Walkthrough + Staggered 3-Bay Smith Machines */}
      <CinemaStage ref={cinemaRef} brandName={brandName} onJumpToMap={jumpToMap} onOpenTrial={() => openTrialModal()} />

      {/* 2. True Continuous-Camera 3D Architectural Gym World */}
      <Arch3DFloorplan brandName={brandName} accentHex={accentHex} />

      {/* 2.5. Editorial Club Operating System Showcase */}
      <section id="clubOsPreview" className="relative bg-[#08090b] border-t border-gold/15 py-20 sm:py-24 px-5 sm:px-10 lg:px-14">
        <div className="max-w-7xl mx-auto">
          <div className="reveal-up rounded-3xl border border-gold/20 bg-gradient-to-br from-[#111216] via-[#0c0d10] to-[#08090b] p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-10 shadow-2xl">
            <div className="max-w-2xl">
              <div className="flex items-center gap-3 mb-3">
                <span className="w-8 h-px bg-gold" />
                <span className="font-mono text-[10px] tracking-[0.26em] uppercase text-gold">
                  Complete Gym Operating System Included
                </span>
              </div>
              <h2 className="font-display text-5xl sm:text-6xl tracking-[0.04em] leading-[0.94] text-bone">
                NOT JUST A WEBSITE.
                <br />A COMPLETE CLUB PLATFORM.
              </h2>
              <p className="mt-4 text-sm text-mist leading-relaxed">
                Built with integrated role portals for Owners (roster, renewals, revenue, expenses, analytics, notifications, settings), Front Desk Reception, Trainers (scoped clients &amp; workout builder), and Members (daily workouts, streak tracking, nutrition, progress, and receipts).
              </p>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 min-w-[240px]">
              <button
                type="button"
                onClick={() => launchDemoRole("admin")}
                className="btn-gold rounded-full px-6 py-3.5 font-mono text-[10px] font-medium tracking-[0.2em] uppercase cursor-pointer text-center"
              >
                Open Owner Admin OS →
              </button>
              <button
                type="button"
                onClick={() => launchDemoRole("member")}
                className="btn-ghost rounded-full px-6 py-3.5 font-mono text-[10px] tracking-[0.2em] uppercase cursor-pointer text-center"
              >
                Open Member App Demo →
              </button>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => launchDemoRole("receptionist")}
                  className="btn-ghost rounded-full px-4 py-2.5 font-mono text-[9px] tracking-[0.16em] uppercase cursor-pointer text-center"
                >
                  Front Desk
                </button>
                <button
                  type="button"
                  onClick={() => launchDemoRole("trainer")}
                  className="btn-ghost rounded-full px-4 py-2.5 font-mono text-[9px] tracking-[0.16em] uppercase cursor-pointer text-center"
                >
                  Coach Portal
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. 3D Glassmorphic Floating Membership Cards */}
      <section id="memberships" className="relative scroll-mt-20 py-24 sm:py-32 px-5 sm:px-10 lg:px-14 overflow-hidden border-t border-gold/15">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/room-01-first-light-corridor.png"
          alt=""
          className="absolute inset-0 w-full h-full object-cover scale-105 blur-md opacity-30 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian via-obsidian/75 to-obsidian pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <div className="font-mono text-[10px] tracking-[0.32em] uppercase text-gold mb-3">Memberships</div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl tracking-[0.05em] leading-[0.94]">
              Choose your level of access
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-mist">
              Hover any tier card to feel the 3D glass depth. Zero hidden joining fees.
            </p>
          </div>

          <div className="tilt-stage grid grid-cols-1 md:grid-cols-3 gap-7 lg:gap-8 items-stretch">
            {demoPlans.map((plan) => {
              const isElite = plan.id === "elite";
              const isPro = plan.id === "pro";
              return (
                <div
                  key={plan.id}
                  onMouseMove={handleTiltMove}
                  onMouseLeave={handleTiltLeave}
                  className={`glass-tier reveal-up rounded-3xl p-8 flex flex-col justify-between ${
                    isElite ? "elite-glow" : ""
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`font-display text-4xl tracking-[0.08em] ${
                          isElite ? "text-gold-light" : "text-bone"
                        }`}
                      >
                        {plan.name}
                      </span>
                      <span
                        className={`font-mono text-[9px] tracking-[0.2em] uppercase px-2.5 py-1 rounded-full ${
                          isElite
                            ? "bg-gold text-obsidian font-semibold px-3"
                            : isPro
                              ? "text-gold border border-gold/35 bg-gold/10"
                              : "text-mist border border-white/15"
                        }`}
                      >
                        {plan.badge}
                      </span>
                    </div>
                    <div className="mt-5 flex items-baseline gap-2">
                      <span className="font-display text-6xl text-bone">
                        ₹{plan.price.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs text-mist">
                        / {plan.durationMonths === 1 ? "month" : plan.durationMonths === 12 ? "year" : `${plan.durationMonths} months`}
                      </span>
                    </div>
                    <p
                      className={`mt-2 font-mono text-[10px] uppercase tracking-[0.16em] ${
                        isElite || isPro ? "text-emerald-400" : "text-gold/80"
                      }`}
                    >
                      {plan.tagline}
                    </p>
                    <ul
                      className={`mt-7 space-y-3 text-sm border-t pt-6 ${
                        isElite ? "text-bone/95 border-gold/25" : "text-bone/85 border-white/10"
                      }`}
                    >
                      {plan.benefits.map((b) => (
                        <li key={b} className="flex items-center gap-2.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-gold" />
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    type="button"
                    onClick={() => openTrialModal(plan.id)}
                    className={`mt-10 w-full rounded-full font-mono uppercase tracking-[0.22em] cursor-pointer ${
                      isElite
                        ? "btn-gold py-4 text-[11px] font-semibold shadow-xl"
                        : "btn-ghost py-3.5 text-[10px]"
                    }`}
                  >
                    Start Free Trial
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Full-Bleed Cinematic Interlude */}
      <section className="relative min-h-[72vh] flex items-center justify-center overflow-hidden border-t border-gold/15 px-6 text-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/interlude-golden-barbell.png"
          alt="Golden skylight beam over Olympic barbell"
          className="absolute inset-0 w-full h-full object-cover brightness-75 contrast-110"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian/80 via-obsidian/35 to-obsidian/90" />
        <div className="relative z-10 max-w-3xl mx-auto py-20">
          <div className="font-mono text-[10px] tracking-[0.38em] uppercase text-gold mb-4">
            Built For The Dedicated
          </div>
          <h2 className="font-display text-6xl sm:text-8xl lg:text-9xl leading-[0.88] tracking-[0.06em] text-bone drop-shadow-[0_12px_36px_rgba(0,0,0,0.9)]">
            TRAIN BEYOND LIMITS.
          </h2>
          <p className="mt-5 text-sm sm:text-base text-bone/80 max-w-lg mx-auto leading-relaxed">
            Step onto calibrated steel, walnut platforms, and warm architectural light designed to make every session feel deliberate.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <button
              id="interludeTrialBtn"
              type="button"
              onClick={() => openTrialModal()}
              className="btn-gold rounded-full px-8 py-3.5 font-mono text-[11px] font-medium tracking-[0.22em] uppercase cursor-pointer"
            >
              Start Your Free Trial
            </button>
            <button
              id="interludeReplayBtn"
              type="button"
              onClick={() => cinemaRef.current?.replay()}
              className="btn-ghost rounded-full px-7 py-3.5 font-mono text-[11px] tracking-[0.2em] uppercase cursor-pointer"
            >
              Replay 3D Walk ↑
            </button>
          </div>
        </div>
      </section>

      {/* 5. Interactive First-Week Planner & Daily Timetable */}
      <section id="planner" className="relative scroll-mt-20 bg-charcoal border-t border-gold/15 py-20 sm:py-28 px-5 sm:px-10 lg:px-14">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-8 h-px bg-gold" />
              <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-gold">
                Plan Your First Week
              </span>
            </div>
            <h2 className="font-display text-5xl sm:text-6xl lg:text-7xl tracking-[0.04em] leading-[0.95]">
              Tell us how you want to train
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-7 space-y-8">
              <div>
                <div className="font-mono text-[10px] tracking-[0.24em] uppercase text-mist mb-3">Your Goal</div>
                <div className="flex flex-wrap gap-2.5">
                  {(Object.keys(GOALS) as GoalKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setGoal(key)}
                      className={`choice-pill rounded-full px-5 py-2.5 text-xs sm:text-sm cursor-pointer ${
                        goal === key ? "active" : ""
                      }`}
                    >
                      {GOALS[key].label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] tracking-[0.24em] uppercase text-mist mb-3">When You Train</div>
                <div className="flex flex-wrap gap-2.5">
                  {TIMES.map((t) => (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setPreferredTime(t.value)}
                      className={`choice-pill rounded-full px-5 py-2.5 text-xs sm:text-sm cursor-pointer ${
                        preferredTime === t.value ? "active" : ""
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <div className="font-mono text-[10px] tracking-[0.24em] uppercase text-mist mb-3">Tier</div>
                <div className="flex flex-wrap gap-2.5">
                  {demoPlans.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPlanId(p.id)}
                      className={`choice-pill rounded-full px-5 py-2.5 text-xs sm:text-sm cursor-pointer ${
                        planId === p.id ? "active" : ""
                      }`}
                    >
                      {p.name[0] + p.name.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>
              <div className="max-w-md">
                <label
                  htmlFor="memberNameInput"
                  className="block font-mono text-[10px] tracking-[0.24em] uppercase text-mist mb-2"
                >
                  Your Name
                </label>
                <input
                  id="memberNameInput"
                  type="text"
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Type your name"
                  className="w-full bg-transparent border-b border-gold/30 focus:border-gold py-3 text-sm text-bone focus:outline-none"
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="glass-panel reveal-up rounded-2xl p-7 sm:p-9 relative">
                <div className="flex items-center justify-between mb-4">
                  <span className="font-mono text-[10px] tracking-[0.24em] uppercase text-gold">
                    Recommended Block
                  </span>
                  <span className="font-mono text-[10px] text-mist">{selectedGoal.cadence}</span>
                </div>
                <h3 className="font-display text-5xl sm:text-6xl tracking-[0.05em] leading-none">
                  {selectedGoal.title}
                </h3>
                <p className="mt-4 text-sm text-mist leading-relaxed">{selectedGoal.desc}</p>
                <div className="mt-5 pt-4 border-t border-gold/15">
                  <div className="font-mono text-[9px] tracking-[0.22em] uppercase text-gold mb-2.5">
                    12-Week Milestone Roadmap
                  </div>
                  <div className="grid grid-cols-3 gap-2 font-mono text-[10px]">
                    <div className="rounded-lg bg-obsidian/70 border border-gold/15 p-2.5">
                      <div className="text-[8px] text-mist uppercase">Wks 1–4</div>
                      <div className="text-bone mt-1 leading-snug">{selectedGoal.m[0]}</div>
                    </div>
                    <div className="rounded-lg bg-obsidian/70 border border-gold/15 p-2.5">
                      <div className="text-[8px] text-mist uppercase">Wks 5–8</div>
                      <div className="text-bone mt-1 leading-snug">{selectedGoal.m[1]}</div>
                    </div>
                    <div className="rounded-lg bg-obsidian/70 border border-gold/25 p-2.5">
                      <div className="text-[8px] text-gold uppercase">Wks 9–12</div>
                      <div className="text-gold mt-1 leading-snug">{selectedGoal.m[2]}</div>
                    </div>
                  </div>
                </div>
                <div className="mt-5 pt-4 border-t border-gold/15 space-y-2.5 font-mono text-xs">
                  <div className="flex justify-between gap-4">
                    <span className="text-mist text-[10px] uppercase">Time</span>
                    <span className="text-bone text-right">{preferredTime}</span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-mist text-[10px] uppercase">Tier</span>
                    <span className="text-gold text-right">
                      {selectedPlan.name} · ₹{selectedPlan.price.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-mist text-[10px] uppercase">Effective</span>
                    <span className="text-bone text-right">{selectedPlan.effectiveMonthly}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openTrialModal()}
                  className="mt-7 w-full btn-gold rounded-full py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] uppercase cursor-pointer"
                >
                  Book On WhatsApp →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="timetable" className="relative scroll-mt-20 bg-obsidian border-t border-gold/15 py-20 sm:py-24 px-5 sm:px-10 lg:px-14">
        <div className="max-w-7xl mx-auto reveal-up">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
            <div>
              <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-gold">Timetable</span>
              <h2 className="font-display text-5xl sm:text-6xl tracking-[0.04em] mt-2">
                Coach-led sessions, every day
              </h2>
            </div>
            <div className="flex gap-2">
              {(["all", "weekday", "weekend"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setScheduleFilter(f)}
                  className={`choice-pill rounded-full px-4 py-2 font-mono text-[10px] uppercase cursor-pointer ${
                    scheduleFilter === f ? "active" : ""
                  }`}
                >
                  {f === "all" ? "All" : f === "weekday" ? "Mon–Fri" : "Sat–Sun"}
                </button>
              ))}
            </div>
          </div>
          <div className="border-t border-gold/20">
            {TIMETABLE.filter((s) => scheduleFilter === "all" || s.dayType === scheduleFilter).map((s) => {
              const isRes = reserved.includes(s.id);
              return (
                <div
                  key={s.id}
                  className="py-5 border-b border-gold/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-baseline gap-6 sm:gap-10">
                    <span className="font-mono text-sm text-gold w-14 shrink-0">{s.time}</span>
                    <div>
                      <div className="font-display text-2xl sm:text-3xl tracking-[0.05em]">{s.title}</div>
                      <div className="text-xs text-mist">{s.focus}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 pl-20 sm:pl-0">
                    <span className="font-mono text-[10px] uppercase text-mist">{s.coach}</span>
                    <button
                      type="button"
                      onClick={() => toggleReserve(s.id)}
                      className={`border rounded-full px-4 py-1.5 font-mono text-[10px] uppercase cursor-pointer ${
                        isRes
                          ? "bg-gold text-obsidian border-gold"
                          : "border-gold/30 text-bone hover:border-gold"
                      }`}
                    >
                      {isRes ? "Reserved ✓" : "Reserve"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="bg-charcoal border-t border-gold/15 py-16 px-5 sm:px-10 lg:px-14">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
          <div>
            <div className="font-display text-4xl tracking-[0.16em] text-gold">{brandName}</div>
            <p className="mt-2 font-mono text-[10px] tracking-[0.2em] uppercase text-mist">
              {city.toUpperCase()} · Open 5:30 AM – 10 PM
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              id="replayTourBtn"
              type="button"
              onClick={() => cinemaRef.current?.replay()}
              className="btn-ghost rounded-full px-5 py-2.5 font-mono text-[10px] tracking-[0.18em] uppercase cursor-pointer"
            >
              Replay Cinema Walk ↑
            </button>
            <button
              id="openRebrandBtn"
              type="button"
              onClick={() => {
                setDraftBrand(brandName);
                setDraftCity(city);
                setDraftAccent(accentHex);
                setRebrandOpen(true);
              }}
              className="btn-gold rounded-full px-5 py-2.5 font-mono text-[10px] font-medium tracking-[0.18em] uppercase cursor-pointer"
            >
              Customize Brand Demo
            </button>
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      <div
        id="bookingModal"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) setBookingOpen(false);
        }}
        className={`modal-backdrop fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 ${
          bookingOpen ? "open" : ""
        }`}
      >
        <div className="glass-panel relative w-full max-w-lg rounded-2xl p-7 sm:p-8 shadow-2xl">
          <button
            type="button"
            onClick={() => setBookingOpen(false)}
            className="absolute top-4 right-5 text-mist hover:text-gold text-xl cursor-pointer"
            aria-label="Close booking modal"
          >
            ✕
          </button>
          <div className="font-mono text-[10px] tracking-[0.24em] uppercase text-gold">
            Free Trial · WhatsApp Ready
          </div>
          <h3 className="font-display text-4xl mt-1">{brandName}</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setBookingOpen(false);
              showToast("Free trial locked!");
            }}
            className="mt-5 space-y-4"
          >
            <input
              type="text"
              required
              value={modalName}
              onChange={(e) => setModalName(e.target.value)}
              placeholder="Your full name"
              className="w-full bg-obsidian/80 border border-gold/25 rounded-lg px-4 py-3 text-sm text-bone focus:outline-none focus:border-gold"
            />
            <div className="bg-obsidian/80 border border-gold/15 rounded-lg p-3.5 text-xs text-bone/85 font-mono whitespace-pre-line">
              {`Hi ${brandName} team! I'm ${modalName || "a new member"}.\n• Goal: ${selectedGoal.label} (${selectedGoal.m[2]})\n• Preferred Time: ${preferredTime}\n• Tier: ${selectedPlan.name} (₹${selectedPlan.price.toLocaleString("en-IN")})`}
            </div>
            <button
              type="submit"
              className="w-full btn-gold rounded-full py-3.5 font-mono text-[11px] font-medium tracking-[0.2em] uppercase cursor-pointer"
            >
              Confirm Free Trial
            </button>
          </form>
        </div>
      </div>

      {/* Live White-Label Client Pitch Rebrand Modal */}
      <div
        id="rebrandModal"
        onMouseDown={(e) => {
          if (e.target === e.currentTarget) setRebrandOpen(false);
        }}
        className={`modal-backdrop fixed inset-0 z-[80] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 ${
          rebrandOpen ? "open" : ""
        }`}
      >
        <div className="glass-panel relative w-full max-w-md rounded-2xl p-7 shadow-2xl">
          <button
            type="button"
            onClick={() => setRebrandOpen(false)}
            className="absolute top-4 right-5 text-mist hover:text-gold text-xl cursor-pointer"
            aria-label="Close rebrand modal"
          >
            ✕
          </button>
          <div className="font-mono text-[10px] tracking-[0.24em] uppercase text-gold">Live Client Pitch Tool</div>
          <h3 className="font-display text-3xl mt-1">Rebrand Site Live</h3>
          <p className="mt-1.5 text-xs text-mist">
            Type the gym owner’s brand name &amp; city during your pitch meeting to rebrand the 3D vault doors and entire site instantly.
          </p>
          <div className="mt-4 space-y-3">
            <input
              type="text"
              value={draftBrand}
              onChange={(e) => setDraftBrand(e.target.value)}
              placeholder="Gym Name"
              className="w-full bg-obsidian/80 border border-gold/25 rounded-lg px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-gold"
            />
            <input
              type="text"
              value={draftCity}
              onChange={(e) => setDraftCity(e.target.value)}
              placeholder="City"
              className="w-full bg-obsidian/80 border border-gold/25 rounded-lg px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-gold"
            />
            <div>
              <div className="font-mono text-[9px] tracking-[0.2em] uppercase text-mist mb-2">
                3D LED &amp; Brand Accent Theme
              </div>
              <div className="grid grid-cols-4 gap-2">
                {ACCENT_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => setDraftAccent(sw.hex)}
                    className={`border rounded-lg py-2 px-1 flex flex-col items-center gap-1 cursor-pointer bg-obsidian/70 ${
                      draftAccent === sw.hex ? "border-gold" : "border-gold/20"
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full" style={{ background: sw.hex }} />
                    <span className="font-mono text-[8px] uppercase text-bone">{sw.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={handleApplyRebrand}
              className="w-full btn-gold rounded-full py-3 font-mono text-[10px] font-medium tracking-[0.2em] uppercase cursor-pointer"
            >
              Apply Live Brand + 3D Wall Sign
            </button>

            <div className="pt-4 mt-2 border-t border-gold/20">
              <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.18em] uppercase">
                <span className="text-gold">Owner ROI Pitch Estimator</span>
                <span className="text-bone">{roiCount} Elite Signups / Mo</span>
              </div>
              <input
                type="range"
                min={2}
                max={15}
                value={roiCount}
                onChange={(e) => setRoiCount(parseInt(e.target.value, 10) || 4)}
                className="w-full mt-2 accent-[#dcc08e] cursor-pointer"
              />
              <div className="mt-2.5 grid grid-cols-2 gap-2 font-mono">
                <div className="rounded-lg bg-obsidian/80 border border-gold/15 p-2.5">
                  <div className="text-[8px] uppercase text-mist">New Monthly Rev</div>
                  <div className="text-sm text-gold font-medium mt-0.5">
                    ₹{roiRev.toLocaleString("en-IN")}
                  </div>
                </div>
                <div className="rounded-lg bg-obsidian/80 border border-gold/15 p-2.5">
                  <div className="text-[8px] uppercase text-mist">₹60k Site Payback</div>
                  <div className="text-sm text-emerald-400 font-medium mt-0.5">
                    {roiDays <= 30 ? `~${roiDays} Days` : `${(60000 / roiRev).toFixed(1)} Months`}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
