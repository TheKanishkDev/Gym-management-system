"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { DemoMember, DemoPlanId } from "@/lib/demo/types";
import { useDemoData } from "@/features/demo/data-provider";
import { useBrand } from "@/features/ironhaus/brand-context";

const today = () => new Date().toISOString().slice(0, 10);

function addMonths(value: string, months: number): string {
  const d = new Date(`${value}T12:00:00`);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, lastDay));
  return d.toISOString().slice(0, 10);
}

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

const inputCls =
  "w-full bg-[#08090b] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-bone focus:outline-none focus:border-gold";

export function MemberRegistration({ role = "receptionist" }: { role?: "admin" | "receptionist" }) {
  const data = useDemoData();
  const { showToast } = useBrand();
  const router = useRouter();
  const basePath = role === "admin" ? "/admin" : "/reception";
  const defaultPlan = data.plans[0];

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    birthDate: "",
    gender: "",
    address: "",
    emergencyContact: "",
    planId: defaultPlan.id as DemoPlanId,
    startDate: today(),
    expiry: addMonths(today(), defaultPlan.durationMonths),
    status: "Active" as DemoMember["status"],
    heightCm: "",
    weightKg: "",
    fitnessGoal: "",
    medicalNotes: "",
    injuries: "",
    trainerId: data.trainers[0]?.id ?? "TR-01",
    notes: "",
  });

  const selectedPlan = data.plans.find((p) => p.id === form.planId) ?? defaultPlan;
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((old) => ({ ...old, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!form.name.trim()) {
      setError("Enter the member's full name.");
      return;
    }
    if (form.expiry < form.startDate) {
      setError("End date must be on or after the start date.");
      return;
    }
    setSaving(true);
    const member = data.addMember({
      ...form,
      name: form.name.trim(),
      heightCm: form.heightCm ? Number(form.heightCm) : null,
      weightKg: form.weightKg ? Number(form.weightKg) : null,
    });
    showToast(`Added ${member.name} (${member.id})`);
    router.push(`${basePath}/members/member-${member.id}`);
  };

  return (
    <div className="max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
            Registration Desk · Local Demo Record
          </div>
          <h2 className="text-2xl font-semibold mt-1">Register new member</h2>
        </div>
        <Link href={`${basePath}/members`} className="font-mono text-[10px] uppercase text-gold hover:underline">
          ← Back to Members
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-sm font-medium mb-4">Personal Information</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Full Name *
              <input required maxLength={100} value={form.name} onChange={(e) => set("name", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Mobile Number *
              <input required type="tel" pattern="[+0-9() .-]{8,20}" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Email
              <input type="email" maxLength={254} value={form.email} onChange={(e) => set("email", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Date of Birth
              <input type="date" max={today()} value={form.birthDate} onChange={(e) => set("birthDate", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Gender
              <select value={form.gender} onChange={(e) => set("gender", e.target.value)} className={inputCls}>
                <option value="">Select if provided</option>
                <option>Female</option>
                <option>Male</option>
                <option>Non-binary</option>
                <option>Prefer not to say</option>
              </select>
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Emergency Contact
              <input type="tel" value={form.emergencyContact} onChange={(e) => set("emergencyContact", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist sm:col-span-2 lg:col-span-3">
              Address
              <input maxLength={250} value={form.address} onChange={(e) => set("address", e.target.value)} className={inputCls} />
            </label>
          </div>
        </section>

        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-sm font-medium mb-4">Membership Plan</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Plan
              <select
                value={form.planId}
                onChange={(e) => {
                  const id = e.target.value as DemoPlanId;
                  const p = data.plans.find((x) => x.id === id) ?? defaultPlan;
                  setForm((old) => ({ ...old, planId: id, expiry: addMonths(old.startDate, p.durationMonths) }));
                }}
                className={inputCls}
              >
                {data.plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {money(p.price)}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Start Date
              <input
                required
                type="date"
                value={form.startDate}
                onChange={(e) =>
                  setForm((old) => ({ ...old, startDate: e.target.value, expiry: addMonths(e.target.value, selectedPlan.durationMonths) }))
                }
                className={inputCls}
              />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Expiry Date
              <input required type="date" min={form.startDate} value={form.expiry} onChange={(e) => set("expiry", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Status
              <select value={form.status} onChange={(e) => set("status", e.target.value as DemoMember["status"])} className={inputCls}>
                {["Active", "Expiring", "Paused", "Expired"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-3 font-mono text-[11px] text-mist">
            Plan price: <span className="text-gold">{money(selectedPlan.price)}</span> ({selectedPlan.effectiveMonthly})
          </p>
        </section>

        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-sm font-medium mb-4">Health, Fitness &amp; Coach Assignment</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Height (cm)
              <input type="number" min={50} max={260} value={form.heightCm} onChange={(e) => set("heightCm", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Weight (kg)
              <input type="number" min={20} max={400} step="0.1" value={form.weightKg} onChange={(e) => set("weightKg", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Assigned Coach
              <select value={form.trainerId} onChange={(e) => set("trainerId", e.target.value)} className={inputCls}>
                {data.trainers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist sm:col-span-2 lg:col-span-3">
              Fitness Goal
              <input maxLength={120} value={form.fitnessGoal} onChange={(e) => set("fitnessGoal", e.target.value)} placeholder="e.g. Build strength" className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Medical Notes
              <textarea rows={3} value={form.medicalNotes} onChange={(e) => set("medicalNotes", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Injuries / Restrictions
              <textarea rows={3} value={form.injuries} onChange={(e) => set("injuries", e.target.value)} className={inputCls} />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Staff Notes
              <textarea rows={3} value={form.notes} onChange={(e) => set("notes", e.target.value)} className={inputCls} />
            </label>
          </div>
        </section>

        {error && <p role="alert" className="text-xs text-red-300">{error}</p>}

        <div className="flex justify-end gap-3">
          <Link href={`${basePath}/members`} className="rounded-xl border border-white/15 px-5 py-3 font-mono text-[10px] uppercase text-mist hover:text-bone">
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="btn-gold rounded-xl px-6 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] cursor-pointer disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save Member Profile"}
          </button>
        </div>
      </form>
    </div>
  );
}

export function MemberProfile({
  memberId,
  role = "receptionist",
}: {
  memberId: string;
  role?: "admin" | "receptionist" | "trainer";
}) {
  const data = useDemoData();
  const { showToast } = useBrand();
  const basePath = role === "admin" ? "/admin" : role === "receptionist" ? "/reception" : "/trainer";
  const member = data.members.find((m) => m.id === memberId);

  const [notes, setNotes] = useState(member?.notes ?? "");
  const [selectedTrainer, setSelectedTrainer] = useState(member?.trainerId ?? "TR-01");

  if (!member) {
    return (
      <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-8">
        <h2 className="text-xl font-medium">Member not found</h2>
        <Link href={`${basePath}/members`} className="mt-4 inline-block font-mono text-xs text-gold hover:underline">
          ← Return to members
        </Link>
      </div>
    );
  }

  const tabs = ["overview", "membership", "attendance", "workout", "diet", "progress", "payments", "notes"];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="w-14 h-14 rounded-full border border-gold/40 bg-gold/10 flex items-center justify-center font-display text-2xl text-gold">
            {member.initials}
          </span>
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold">
              Member Profile · {member.id}
            </div>
            <h2 className="text-3xl font-semibold mt-0.5">{member.name}</h2>
            <p className="text-xs text-mist mt-0.5">
              {member.status} · {member.plan} · Coach {member.trainer}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              const next = member.status === "Active" ? "Paused" : "Active";
              data.updateMember(member.id, { status: next });
              showToast(`Status updated to ${next}`);
            }}
            className="rounded-xl border border-white/15 px-4 py-2 font-mono text-[10px] uppercase text-bone hover:border-gold cursor-pointer"
          >
            Toggle Status ({member.status})
          </button>
          <Link href={`${basePath}/members`} className="rounded-xl border border-gold/30 px-4 py-2 font-mono text-[10px] uppercase text-gold hover:bg-gold/10">
            ← Members
          </Link>
        </div>
      </div>

      <nav className="flex gap-2 overflow-x-auto pb-2 border-b border-white/10">
        {tabs.map((t) => (
          <a
            key={t}
            href={`#${t}`}
            className="shrink-0 rounded-full border border-white/10 px-3.5 py-1.5 font-mono text-[10px] uppercase text-mist hover:border-gold hover:text-bone"
          >
            {t}
          </a>
        ))}
      </nav>

      <div className="grid gap-5 lg:grid-cols-2">
        <section id="overview" className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium mb-4">Overview</h3>
          <div className="grid grid-cols-2 gap-4 text-xs">
            {[
              ["Phone", member.phone],
              ["Email", member.email || "Not provided"],
              ["Date of Birth", member.birthDate || "Not provided"],
              ["Gender", member.gender || "Not provided"],
              ["Joined", member.joined],
              ["Expiry", member.expiry],
              ["Fitness Goal", member.fitnessGoal || "—"],
              ["Height", member.heightCm ? `${member.heightCm} cm` : "—"],
              ["Weight", member.weightKg ? `${member.weightKg} kg` : "—"],
              ["Emergency", member.emergencyContact || "—"],
            ].map(([k, v]) => (
              <div key={k}>
                <div className="font-mono text-[9px] uppercase text-mist">{k}</div>
                <div className="mt-1 text-bone">{v}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="membership" className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 space-y-4">
          <h3 className="text-base font-medium">Membership &amp; Coach</h3>
          <div className="rounded-xl bg-[#08090b] border border-white/10 p-4 text-xs space-y-1">
            <div className="font-medium text-sm text-bone">{member.plan}</div>
            <div className="text-mist font-mono">
              {member.startDate} → {member.expiry} · {money(member.amount - member.discount)} · {member.paymentStatus}
            </div>
          </div>
          {role !== "trainer" && (
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 grid gap-1.5 font-mono text-[10px] uppercase text-mist">
                Assigned Coach
                <select value={selectedTrainer} onChange={(e) => setSelectedTrainer(e.target.value)} className={inputCls}>
                  {data.trainers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={() => {
                  const t = data.trainers.find((x) => x.id === selectedTrainer);
                  if (!t) return;
                  data.updateMember(member.id, { trainerId: t.id, trainer: t.name });
                  showToast(`Reassigned to ${t.name}`);
                }}
                className="rounded-xl border border-gold/30 px-4 py-2.5 font-mono text-[10px] uppercase text-gold hover:bg-gold/10 cursor-pointer"
              >
                Update Coach
              </button>
            </div>
          )}
        </section>

        <section id="attendance" className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium mb-3">Attendance History</h3>
          <div className="divide-y divide-white/10 text-xs">
            {data.attendance.filter((a) => a.memberId === member.id).slice(0, 6).map((a) => (
              <div key={a.id} className="py-2.5 flex justify-between">
                <span className="font-mono text-bone">{a.date} · {a.source}</span>
                <span className="font-mono text-gold">
                  {new Date(a.checkedInAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
                </span>
              </div>
            ))}
            {data.attendance.filter((a) => a.memberId === member.id).length === 0 && (
              <p className="text-mist py-2">No check-ins recorded yet.</p>
            )}
          </div>
        </section>

        <section id="workout" className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium mb-3">Assigned Workouts</h3>
          <div className="divide-y divide-white/10 text-xs">
            {data.workouts.filter((w) => w.memberIds.includes(member.id)).map((w) => (
              <div key={w.id} className="py-2.5 flex justify-between">
                <span className="text-bone font-medium">{w.title}</span>
                <span className="font-mono text-mist">{w.exercises.length} exercises</span>
              </div>
            ))}
            {data.workouts.filter((w) => w.memberIds.includes(member.id)).length === 0 && (
              <p className="text-mist py-2">No workout plans assigned yet.</p>
            )}
          </div>
        </section>

        <section id="diet" className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium mb-3">Diet Plan</h3>
          {data.diets.filter((d) => d.memberId === member.id).map((d) => (
            <div key={d.name} className="text-xs">
              <div className="text-bone font-medium">{d.name}</div>
              <div className="font-mono text-gold mt-1">
                {d.calories} kcal · {d.proteinGrams}g protein · {d.carbsGrams}g carbs · {d.fatsGrams}g fats
              </div>
            </div>
          ))}
          {data.diets.filter((d) => d.memberId === member.id).length === 0 && (
            <p className="text-xs text-mist">No diet plan assigned yet.</p>
          )}
        </section>

        <section id="progress" className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium mb-3">Progress Check-ins</h3>
          <div className="divide-y divide-white/10 text-xs">
            {data.progress.filter((p) => p.memberId === member.id).slice(0, 5).map((p) => (
              <div key={p.id} className="py-2.5 flex justify-between">
                <span className="text-mist">{p.date} · {p.note}</span>
                <span className="font-mono text-gold font-semibold">{p.weightKg} kg</span>
              </div>
            ))}
            {data.progress.filter((p) => p.memberId === member.id).length === 0 && (
              <p className="text-mist py-2">No progress logs yet.</p>
            )}
          </div>
        </section>

        <section id="payments" className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium mb-3">Payments</h3>
          <div className="divide-y divide-white/10 text-xs">
            {data.payments.filter((p) => p.memberId === member.id).slice(0, 5).map((p) => (
              <div key={p.id} className="py-2.5 flex justify-between">
                <span className="font-mono text-bone">{p.id} · {p.method}</span>
                <span className={`font-mono ${p.status === "Paid" ? "text-emerald-400" : "text-gold"}`}>
                  {money(p.paidAmount)} · {p.status}
                </span>
              </div>
            ))}
            {data.payments.filter((p) => p.memberId === member.id).length === 0 && (
              <p className="text-mist py-2">No payment records yet.</p>
            )}
          </div>
        </section>

        <section id="notes" className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium mb-2">Notes &amp; Health</h3>
          <p className="text-xs text-mist mb-3">
            Medical: {member.medicalNotes || "None recorded"} · Restrictions: {member.injuries || "None recorded"}
          </p>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            className={inputCls}
          />
          <button
            type="button"
            onClick={() => {
              data.updateMember(member.id, { notes });
              showToast("Saved notes to member profile");
            }}
            className="mt-3 btn-gold rounded-xl px-4 py-2 font-mono text-[10px] font-medium uppercase cursor-pointer"
          >
            Save Notes
          </button>
        </section>
      </div>
    </div>
  );
}

export function MembershipDesk() {
  const data = useDemoData();
  const { showToast } = useBrand();
  const [memberId, setMemberId] = useState(data.members[0]?.id ?? "");
  const member = data.members.find((m) => m.id === memberId);
  const [planId, setPlanId] = useState<DemoPlanId>(member?.planId ?? data.plans[0].id);
  const [start, setStart] = useState(today());
  const plan = data.plans.find((p) => p.id === planId) ?? data.plans[0];
  const [end, setEnd] = useState(addMonths(today(), plan.durationMonths));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        {data.plans.map((p) => {
          const count = data.members.filter((m) => m.planId === p.id).length;
          return (
            <div key={p.id} className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
              <div className="flex items-center justify-between">
                <span className="font-display text-3xl text-gold">{p.name}</span>
                <span className="font-mono text-[9px] uppercase text-mist border border-white/15 px-2.5 py-0.5 rounded-full">
                  {p.durationMonths} {p.durationMonths === 1 ? "mo" : "mos"}
                </span>
              </div>
              <div className="text-2xl font-semibold mt-3">{money(p.price)}</div>
              <p className="text-[11px] text-emerald-400 font-mono mt-1">{p.effectiveMonthly}</p>
              <ul className="mt-4 space-y-1.5 text-xs text-mist border-t border-white/10 pt-3">
                {p.benefits.map((b) => (
                  <li key={b}>· {b}</li>
                ))}
              </ul>
              <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[10px] text-gold">
                {count} active/enrolled members
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 space-y-4">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold">Renewal Desk · Demo</div>
            <h3 className="text-lg font-medium mt-0.5">Renew membership</h3>
          </div>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Member
            <select
              value={memberId}
              onChange={(e) => {
                const next = data.members.find((m) => m.id === e.target.value);
                setMemberId(e.target.value);
                if (next) {
                  setPlanId(next.planId);
                  const np = data.plans.find((p) => p.id === next.planId) ?? plan;
                  setEnd(addMonths(start, np.durationMonths));
                }
              }}
              className={inputCls}
            >
              {data.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} · {m.id}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Plan
            <select
              value={planId}
              onChange={(e) => {
                const id = e.target.value as DemoPlanId;
                const np = data.plans.find((p) => p.id === id) ?? data.plans[0];
                setPlanId(id);
                setEnd(addMonths(start, np.durationMonths));
              }}
              className={inputCls}
            >
              {data.plans.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} · {money(p.price)}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Start Date
              <input
                type="date"
                value={start}
                onChange={(e) => {
                  setStart(e.target.value);
                  setEnd(addMonths(e.target.value, plan.durationMonths));
                }}
                className={inputCls}
              />
            </label>
            <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
              Expiry Date
              <input type="date" min={start} value={end} onChange={(e) => setEnd(e.target.value)} className={inputCls} />
            </label>
          </div>
          <div className="rounded-xl bg-[#08090b] border border-white/10 p-3.5 flex items-center justify-between text-xs">
            <span className="text-mist">Renewal Total</span>
            <span className="font-mono text-base text-gold font-medium">{money(plan.price)}</span>
          </div>
          <button
            type="button"
            disabled={!member}
            onClick={() => {
              if (!member) return;
              data.updateMember(member.id, {
                planId: plan.id,
                plan: `${plan.name} · ${plan.durationMonths} ${plan.durationMonths === 1 ? "month" : "months"}`,
                amount: plan.price,
                startDate: start,
                expiry: end,
                status: "Active",
                paymentStatus: "Due",
              });
              showToast(`Renewed ${member.name} on ${plan.name}`);
            }}
            className="w-full btn-gold rounded-xl py-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] cursor-pointer disabled:opacity-50"
          >
            Record Renewal
          </button>
        </section>

        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-lg font-medium mb-4">Upcoming Expiries</h3>
          <div className="divide-y divide-white/10 text-xs">
            {[...data.members]
              .sort((a, b) => a.expiry.localeCompare(b.expiry))
              .slice(0, 10)
              .map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-medium text-bone">{m.name}</div>
                    <div className="font-mono text-[10px] text-mist">
                      {m.id} · {m.plan}
                    </div>
                  </div>
                  <div className="text-right">
                    <span
                      className={`px-2 py-0.5 rounded-full font-mono text-[9px] ${
                        m.status === "Active"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : m.status === "Expiring"
                            ? "bg-gold/15 text-gold"
                            : "bg-white/10 text-mist"
                      }`}
                    >
                      {m.status}
                    </span>
                    <div className="font-mono text-[10px] text-mist mt-1">Exp {m.expiry}</div>
                  </div>
                </div>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
