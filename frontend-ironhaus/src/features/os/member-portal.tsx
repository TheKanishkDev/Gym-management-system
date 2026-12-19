"use client";

import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import type { DemoMember } from "@/lib/demo/types";
import { useDemoData } from "@/features/demo/data-provider";
import { useBrand } from "@/features/ironhaus/brand-context";
import { cinemaAudio } from "@/features/ironhaus/cinema-audio";
import { GoldLineChart } from "./os-charts";

const WEEK = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const money = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export function MemberPortal({
  member,
  section,
}: {
  member: DemoMember;
  section: string;
}) {
  const data = useDemoData();
  const { showToast } = useBrand();
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");

  const today = new Date();
  const day = today.getDay();
  const todayKey = today.toISOString().slice(0, 10);

  const workout =
    data.workouts.find((w) => w.day === day && w.memberIds.includes(member.id)) ??
    data.workouts.find((w) => w.memberIds.includes(member.id));
  const totalSets = workout?.exercises.reduce((s, ex) => s + ex.sets, 0) ?? 0;
  const completedSetsToday = workout
    ? Object.entries(data.completedSets).filter(
        ([k, v]) => k.startsWith(`${member.id}:${todayKey}:${workout.id}:`) && v.includes("done"),
      ).length
    : 0;

  const completedDates = useMemo(
    () => data.completedWorkoutDates[member.id] ?? [],
    [data.completedWorkoutDates, member.id],
  );
  const streak = useMemo(() => {
    let count = 0;
    const cursor = new Date();
    if (!completedDates.includes(cursor.toISOString().slice(0, 10))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    for (let i = 0; i < 365; i++) {
      const k = cursor.toISOString().slice(0, 10);
      if (!completedDates.includes(k)) break;
      count++;
      cursor.setDate(cursor.getDate() - 1);
    }
    return count;
  }, [completedDates]);

  const progressEntries = data.progress.filter((p) => p.memberId === member.id);
  const latestWeight = progressEntries[0]?.weightKg ?? member.weightKg ?? "—";
  const diet = data.diets.find((d) => d.memberId === member.id);
  const activeCheckIn = data.attendance.find((a) => a.memberId === member.id && !a.checkedOutAt);

  if (section === "workout") {
    return (
      <div className="max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold">
              {WEEK[day]} · {workout?.category ?? "Training"}
            </div>
            <h2 className="text-2xl font-semibold mt-0.5">{workout?.title ?? "Recovery Day"}</h2>
          </div>
          <div className="font-mono text-sm text-gold">
            {completedSetsToday} / {totalSets} Sets Logged
          </div>
        </div>

        {(workout?.exercises ?? []).map((ex) => (
          <div key={ex.id} className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
            <div className="text-base font-medium text-bone">{ex.name}</div>
            <div className="text-xs text-mist font-mono mt-0.5">
              {ex.sets} sets · {ex.reps} reps · {ex.restSeconds}s rest
            </div>
            <p className="text-xs text-mist/80 mt-1">{ex.instructions}</p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              {Array.from({ length: ex.sets }, (_, si) => {
                const key = `${member.id}:${todayKey}:${workout?.id}:${ex.id}:${si + 1}`;
                const done = Boolean(data.completedSets[key]?.includes("done"));
                return (
                  <button
                    key={key}
                    type="button"
                    role="checkbox"
                    aria-checked={done}
                    aria-label={`${ex.name}, set ${si + 1}`}
                    onClick={() => {
                      data.toggleSet(key, member.id, workout?.id ?? "", totalSets);
                      cinemaAudio.rackClick();
                    }}
                    className={`w-9 h-9 rounded-full font-mono text-xs transition-all cursor-pointer ${
                      done
                        ? "bg-emerald-500 text-obsidian font-bold"
                        : "border border-white/20 text-bone hover:border-gold"
                    }`}
                  >
                    {done ? "✓" : si + 1}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (section === "nutrition") {
    return (
      <div className="max-w-3xl space-y-5">
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h2 className="text-xl font-medium">{diet?.name ?? "Balanced performance"}</h2>
          <p className="text-xs text-gold font-mono mt-1">
            {diet?.calories ?? 1950} kcal · {diet?.proteinGrams ?? 115}g protein daily target
          </p>
          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            {[
              ["Calories", `${diet?.calories ?? 1950}`, "kcal"],
              ["Protein", `${diet?.proteinGrams ?? 115}`, "g"],
              ["Carbs", `${diet?.carbsGrams ?? 220}`, "g"],
              ["Fats", `${diet?.fatsGrams ?? 64}`, "g"],
            ].map(([lbl, val, unit]) => (
              <div key={lbl} className="rounded-xl bg-[#08090b] border border-white/10 p-3">
                <div className="text-[9px] uppercase text-mist">{lbl}</div>
                <div className="text-lg text-bone mt-1">
                  {val} <span className="text-[10px] text-mist">{unit}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 space-y-3">
            {(diet?.meals ?? []).map((m) => (
              <div key={m.time} className="rounded-xl bg-[#08090b] border border-white/10 p-4">
                <div className="font-mono text-[10px] text-gold uppercase">
                  {m.time} · {m.name}
                </div>
                <div className="text-sm mt-1 text-bone">{m.description}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (section === "progress") {
    const handleLog = (e: FormEvent) => {
      e.preventDefault();
      const num = parseFloat(weight);
      if (Number.isNaN(num)) return;
      data.addProgress({
        memberId: member.id,
        date: todayKey,
        weightKg: num,
        note: note.trim() || "Live check-in",
      });
      setWeight("");
      setNote("");
      showToast(`Progress logged: ${num} kg`);
    };

    const chartVals = [...progressEntries].reverse().map((p) => p.weightKg);
    const chartLbls = [...progressEntries].reverse().map((p) => p.date.slice(5));

    return (
      <div className="max-w-3xl space-y-6">
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h2 className="text-xl font-medium mb-1">Your Progress</h2>
          <p className="text-xs text-mist mb-4">Log a live weight check-in to update your dashboard KPI.</p>
          <form onSubmit={handleLog} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="number"
                step="0.1"
                min={20}
                max={400}
                required
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="Weight in kg (e.g. 68.5)"
                className="bg-[#08090b] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-gold"
              />
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional note (e.g. Morning fasted)"
                className="bg-[#08090b] border border-white/15 rounded-xl px-4 py-2.5 text-sm text-bone focus:outline-none focus:border-gold"
              />
            </div>
            <button
              type="submit"
              className="bg-[#244e39] hover:bg-[#2d6147] text-white px-5 py-2.5 rounded-xl text-xs font-medium cursor-pointer"
            >
              Save check-in
            </button>
          </form>

          {chartVals.length > 0 && (
            <div className="mt-6">
              <GoldLineChart values={chartVals} labels={chartLbls} />
            </div>
          )}

          <div className="mt-6 divide-y divide-white/10">
            {progressEntries.map((p) => (
              <div key={p.id} className="py-3 flex justify-between text-xs">
                <div>
                  <span className="text-bone font-mono">{p.date}</span>
                  <span className="text-mist ml-2">{p.note}</span>
                </div>
                <span className="font-mono text-gold font-semibold">{p.weightKg} kg</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (section === "attendance") {
    return (
      <div className="max-w-2xl rounded-2xl bg-[#0e1014] border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-xl font-medium">Attendance History</h2>
            <p className="text-xs text-mist">
              {activeCheckIn ? "Currently checked in on the floor" : "Not checked in yet today"}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (activeCheckIn) {
                data.checkOut(member.id);
                showToast("Checked out");
              } else if (data.checkIn(member.id, "QR")) {
                showToast("Checked in ✓");
              } else {
                showToast("Check-in unavailable for this membership status");
              }
            }}
            className="btn-gold rounded-xl px-4 py-2 font-mono text-[10px] uppercase font-medium cursor-pointer"
          >
            {activeCheckIn ? "Check Out" : "Simulate QR Check-In"}
          </button>
        </div>
        <div className="divide-y divide-white/10 text-xs">
          {data.attendance
            .filter((a) => a.memberId === member.id)
            .map((a) => (
              <div key={a.id} className="py-3 flex justify-between gap-3">
                <span className="font-mono text-bone">
                  {a.date} · {a.source} Check-in
                </span>
                <span className="font-mono text-gold">
                  {new Date(a.checkedInAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
                  {a.checkedOutAt
                    ? ` – ${new Date(a.checkedOutAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}`
                    : " · active"}
                </span>
              </div>
            ))}
        </div>
      </div>
    );
  }

  if (section === "payments") {
    const myPayments = data.payments.filter((p) => p.memberId === member.id);
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl">
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <div className="font-mono text-[9px] uppercase text-gold">Current Plan</div>
          <h2 className="text-2xl font-semibold mt-1">{member.plan}</h2>
          <p className="text-xs text-emerald-400 mt-1">
            {member.status} · Expires {member.expiry}
          </p>
          <p className="text-xs text-mist mt-2">Assigned Coach: {member.trainer}</p>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <div className="font-mono text-[9px] uppercase text-gold mb-3">Payment Receipts</div>
          <div className="divide-y divide-white/10 text-xs">
            {myPayments.map((p) => (
              <div key={p.id} className="py-2.5 flex justify-between gap-2">
                <span>
                  {p.id} · {p.method}
                </span>
                <span className={`font-mono ${p.status === "Paid" ? "text-emerald-400" : "text-gold"}`}>
                  {money(p.paidAmount)} · {p.status}
                </span>
              </div>
            ))}
            {myPayments.length === 0 && <p className="text-mist py-2">No receipts recorded yet.</p>}
          </div>
        </div>
      </div>
    );
  }

  if (section === "profile") {
    return (
      <div className="max-w-3xl rounded-2xl bg-[#0e1014] border border-white/10 p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 text-xs">
        {[
          ["Member ID", member.id],
          ["Full Name", member.name],
          ["Email", member.email],
          ["Phone", member.phone],
          ["Assigned Trainer", member.trainer],
          ["Fitness Goal", member.fitnessGoal],
          ["Height", member.heightCm ? `${member.heightCm} cm` : "—"],
          ["Emergency Contact", member.emergencyContact || "—"],
        ].map(([k, v]) => (
          <div key={k}>
            <div className="font-mono text-[9px] uppercase text-mist">{k}</div>
            <div className="text-sm font-medium mt-1 text-bone">{v}</div>
          </div>
        ))}
      </div>
    );
  }

  // Overview
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-mist">A focused week, one rep at a time. Your plan is ready when you are.</p>
        <Link
          href="/member/workout"
          className="btn-gold rounded-full px-5 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.18em]"
        >
          Start today’s workout →
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="font-mono text-[9px] uppercase text-mist">Current Streak</div>
          <div className="text-2xl font-semibold mt-2">{streak} {streak === 1 ? "day" : "days"}</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="font-mono text-[9px] uppercase text-mist">Completed Sets</div>
          <div className="text-2xl font-semibold mt-2 text-gold">
            {completedSetsToday} / {totalSets}
          </div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="font-mono text-[9px] uppercase text-mist">Membership</div>
          <div className="text-2xl font-semibold mt-2 text-emerald-400">{member.status}</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="font-mono text-[9px] uppercase text-mist">Latest Progress</div>
          <div className="text-2xl font-semibold mt-2">{latestWeight} kg</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="font-mono text-[9px] uppercase text-gold">Today’s Workout</div>
              <h3 className="text-xl font-medium mt-0.5">{workout?.title ?? "Recovery Day"}</h3>
            </div>
            <span className="font-mono text-xs text-mist">
              {completedSetsToday}/{totalSets} sets complete
            </span>
          </div>
          <div className="divide-y divide-white/10">
            {(workout?.exercises ?? []).map((ex) => {
              const done = Array.from({ length: ex.sets }, (_, i) =>
                data.completedSets[`${member.id}:${todayKey}:${workout?.id}:${ex.id}:${i + 1}`]?.includes("done"),
              ).filter(Boolean).length;
              return (
                <div key={ex.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-medium">{ex.name}</div>
                    <div className="text-xs text-mist font-mono">
                      {ex.sets} sets · {ex.reps} reps · {ex.restSeconds}s rest
                    </div>
                  </div>
                  <span className={`font-mono text-xs ${done === ex.sets ? "text-emerald-400" : "text-gold"}`}>
                    {done}/{ex.sets} sets
                  </span>
                </div>
              );
            })}
          </div>
          <Link href="/member/workout" className="mt-4 inline-block font-mono text-[10px] uppercase text-gold hover:underline">
            Open interactive set logger →
          </Link>
        </div>

        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <div className="font-mono text-[9px] uppercase text-gold mb-3">Your Week</div>
          <div className="space-y-2 text-xs">
            {WEEK.map((dayName, idx) => {
              const w = data.workouts.find((item) => item.day === idx && item.memberIds.includes(member.id));
              const isToday = idx === day;
              return (
                <div
                  key={dayName}
                  className={`flex justify-between gap-2 px-2.5 py-1.5 rounded-lg ${
                    isToday ? "text-gold font-medium bg-gold/10" : "text-mist"
                  }`}
                >
                  <span>{isToday ? `${dayName} · Today` : dayName}</span>
                  <span className="truncate">{w?.title ?? "Rest Day"}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
