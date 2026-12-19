"use client";

import Link from "next/link";
import { useState } from "react";
import type { DemoRole } from "@/lib/demo/types";
import { useAuth } from "@/features/auth/auth-provider";
import { useDemoData } from "@/features/demo/data-provider";
import { useBrand } from "@/features/ironhaus/brand-context";
import { MemberProfile, MemberRegistration, MembershipDesk } from "./member-workflows";
import { WorkoutBuilder } from "./workout-builder";
import {
  AttendanceDesk,
  ExpensesView,
  NotificationsView,
  PaymentDesk,
  ReportsView,
  SettingsView,
} from "./ops-modules";
import { MemberPortal } from "./member-portal";

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

export function RoleWorkspace({ role, section = "overview" }: { role: DemoRole; section?: string }) {
  const data = useDemoData();
  const { demoSession } = useAuth();
  const { showToast } = useBrand();
  const [search, setSearch] = useState("");

  const basePath = role === "admin" ? "/admin" : role === "receptionist" ? "/reception" : `/${role}`;
  const member = demoSession?.memberId
    ? data.members.find((m) => m.id === demoSession.memberId) ?? data.members[0]
    : data.members[0];
  const myTrainer = demoSession?.trainerId
    ? data.trainers.find((t) => t.id === demoSession.trainerId) ?? data.trainers[0]
    : data.trainers[0];

  if (role === "member") {
    return <MemberPortal member={member} section={section} />;
  }

  if (section === "members/new" && (role === "admin" || role === "receptionist")) {
    return <MemberRegistration role={role} />;
  }
  if (section.startsWith("members/member-")) {
    return <MemberProfile memberId={section.slice("members/member-".length)} role={role} />;
  }
  if (section === "attendance" && (role === "admin" || role === "receptionist")) {
    return <AttendanceDesk />;
  }
  if (section === "payments" && (role === "admin" || role === "receptionist")) {
    return <PaymentDesk />;
  }
  if (section === "memberships" && (role === "admin" || role === "receptionist")) {
    return <MembershipDesk />;
  }
  if (section === "workouts" && (role === "admin" || role === "trainer")) {
    return <WorkoutBuilder trainerId={myTrainer.id} scopeAll={role === "admin"} />;
  }
  if (section === "expenses" && role === "admin") {
    return <ExpensesView />;
  }
  if (section === "reports" && role === "admin") {
    return <ReportsView />;
  }
  if (section === "notifications" && (role === "admin" || role === "receptionist")) {
    return <NotificationsView />;
  }
  if (section === "settings" && role === "admin") {
    return <SettingsView />;
  }

  if (section === "diet-plans") {
    return (
      <div className="grid gap-5 md:grid-cols-2">
        {data.diets.map((d) => {
          const owner = data.members.find((m) => m.id === d.memberId);
          return (
            <div key={d.memberId} className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
              <div className="font-mono text-[9px] uppercase text-gold">
                {owner?.name ?? "Member"} · Coach {owner?.trainer ?? "IRONHAUS"}
              </div>
              <h3 className="text-lg font-medium mt-1">{d.name}</h3>
              <p className="font-mono text-xs text-mist mt-1">
                {d.calories} kcal · {d.proteinGrams}g P · {d.carbsGrams}g C · {d.fatsGrams}g F
              </p>
              <div className="mt-4 divide-y divide-white/10 text-xs">
                {d.meals.map((meal) => (
                  <div key={meal.time} className="py-2.5">
                    <span className="font-mono text-gold mr-2">{meal.time}</span>
                    <strong className="text-bone">{meal.name}:</strong>{" "}
                    <span className="text-mist">{meal.description}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  if (section === "progress") {
    return (
      <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
        <h2 className="text-lg font-medium mb-4">Member Progress Check-Ins</h2>
        <div className="divide-y divide-white/10 text-xs">
          {data.progress.map((p) => {
            const m = data.members.find((x) => x.id === p.memberId);
            return (
              <div key={p.id} className="py-3 flex justify-between gap-3">
                <div>
                  <span className="text-bone font-medium">{m?.name ?? p.memberId}</span>
                  <span className="font-mono text-mist ml-2">
                    {p.date} · {p.note}
                  </span>
                </div>
                <span className="font-mono text-gold font-semibold">{p.weightKg} kg</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (section === "trainers" && role === "admin") {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.trainers.map((t) => {
          const count = data.members.filter((m) => m.trainerId === t.id).length;
          return (
            <div key={t.id} className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
              <div className="font-mono text-[10px] uppercase text-gold">
                {count} Assigned Members · {t.experienceYears} yrs exp
              </div>
              <h3 className="text-xl font-medium mt-1">{t.name}</h3>
              <p className="text-xs text-mist mt-1">{t.specialty}</p>
              <p className="text-xs text-mist/80 mt-2">{t.bio}</p>
              <div className="mt-4 pt-3 border-t border-white/10 font-mono text-[11px] text-bone/80">
                {t.schedule}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  const scopedMembers = data.members
    .filter((m) => (role === "trainer" ? m.trainerId === myTrainer.id : true))
    .filter((m) => `${m.name} ${m.id} ${m.phone}`.toLowerCase().includes(search.toLowerCase()));

  if (section === "members") {
    return (
      <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search member name, ID, or phone…"
            className="bg-[#08090b] border border-white/15 rounded-xl px-4 py-2 text-xs text-bone w-72 focus:outline-none focus:border-gold"
          />
          {(role === "admin" || role === "receptionist") && (
            <Link
              href={`${basePath}/members/new`}
              className="btn-gold rounded-xl px-4 py-2 font-mono text-[10px] font-medium uppercase"
            >
              + Register Member
            </Link>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="font-mono text-[9px] uppercase text-mist border-b border-white/10">
              <tr>
                <th className="py-3 pr-3">Member</th>
                <th className="py-3 pr-3">Plan</th>
                <th className="py-3 pr-3">Status</th>
                <th className="py-3 pr-3">Expiry</th>
                <th className="py-3 pr-3">Coach</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {scopedMembers.map((m) => (
                <tr key={m.id}>
                  <td className="py-3 pr-3">
                    <Link href={`${basePath}/members/member-${m.id}`} className="font-medium text-bone hover:text-gold">
                      {m.name}
                    </Link>
                    <div className="font-mono text-[10px] text-mist">
                      {m.id} · {m.phone}
                    </div>
                  </td>
                  <td className="py-3 pr-3 text-mist">{m.plan}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] ${
                        m.status === "Active"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : m.status === "Expiring"
                            ? "bg-gold/15 text-gold"
                            : "bg-white/10 text-mist"
                      }`}
                    >
                      {m.status}
                    </span>
                  </td>
                  <td className="py-3 pr-3 font-mono text-mist">{m.expiry}</td>
                  <td className="py-3 pr-3 text-mist">{m.trainer}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        const next = m.status === "Active" ? "Paused" : "Active";
                        data.updateMember(m.id, { status: next });
                        showToast(`${m.name}: ${next}`);
                      }}
                      className="rounded-lg border border-white/15 px-2.5 py-1 font-mono text-[10px] text-mist hover:text-bone hover:border-gold cursor-pointer"
                    >
                      Toggle
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Overview dashboards (exact IronHaus obsidian/gold layout with LIVE store math)
  const totalMembers = data.members.length;
  const activeCount = data.members.filter((m) => m.status === "Active").length;
  const expiringCount = data.members.filter((m) => m.status === "Expiring").length;
  const paidRev = data.payments.filter((p) => p.status === "Paid").reduce((a, b) => a + b.paidAmount, 0);
  const checkedInNow = data.attendance.filter((a) => !a.checkedOutAt);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">{role === "trainer" ? "Assigned members" : "Total members"}</div>
          <div className="text-3xl font-semibold mt-2">{role === "trainer" ? scopedMembers.length : totalMembers}</div>
          <div className="text-[11px] text-mist mt-1">{activeCount} active memberships</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">{role === "receptionist" ? "Checked in now" : "Active members"}</div>
          <div className="text-3xl font-semibold mt-2">{role === "receptionist" ? checkedInNow.length : activeCount}</div>
          <div className="text-[11px] text-emerald-400 mt-1">Live local store</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">Expiring soon</div>
          <div className="text-3xl font-semibold mt-2 text-gold">{expiringCount}</div>
          <div className="text-[11px] text-mist mt-1">Renewal reminders due</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">{role === "trainer" ? "Active plans" : "Recorded revenue"}</div>
          <div className="text-3xl font-semibold mt-2 text-gold">
            {role === "trainer"
              ? data.workouts.filter((w) => w.trainerId === myTrainer.id).length
              : money(paidRev)}
          </div>
          <div className="text-[11px] text-mist mt-1">
            {role === "trainer" ? "Assigned workout templates" : "Paid demo receipts"}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-medium">{role === "trainer" ? "Your assigned clients" : "Recent members"}</h3>
              <p className="text-xs text-mist">Live profiles in local demo state</p>
            </div>
            <Link href={`${basePath}/members`} className="font-mono text-[10px] text-gold uppercase hover:underline">
              Manage all →
            </Link>
          </div>
          <div className="divide-y divide-white/10">
            {scopedMembers.slice(0, 6).map((m) => (
              <div key={m.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <Link href={`${basePath}/members/member-${m.id}`} className="text-sm font-medium text-bone hover:text-gold">
                    {m.name}
                  </Link>
                  <div className="text-xs text-mist font-mono">
                    {m.id} · {m.plan}
                  </div>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full font-mono text-[10px] ${
                    m.status === "Active"
                      ? "bg-emerald-500/15 text-emerald-300"
                      : m.status === "Expiring"
                        ? "bg-gold/15 text-gold"
                        : "bg-white/10 text-mist"
                  }`}
                >
                  {m.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-medium">Today at the gym</h3>
              <p className="text-xs text-mist">Live attendance check-ins</p>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot" />
          </div>
          <div className="divide-y divide-white/10">
            {checkedInNow.slice(0, 5).map((a) => (
              <div key={a.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <div className="text-bone font-medium">{a.memberName}</div>
                  <div className="text-[10px] text-mist">{a.source} check-in</div>
                </div>
                <span className="font-mono text-gold">
                  {new Date(a.checkedInAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })}
                </span>
              </div>
            ))}
            {checkedInNow.length === 0 && <p className="py-3 text-xs text-mist">No members checked in right now.</p>}
          </div>
          {role !== "trainer" && (
            <Link
              href={`${basePath}/attendance`}
              className="mt-4 block text-center w-full py-2.5 rounded-xl border border-white/15 font-mono text-[10px] uppercase text-bone hover:border-gold"
            >
              Open Attendance Desk →
            </Link>
          )}
        </div>
      </div>

      {role !== "trainer" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
            <h3 className="text-base font-medium mb-3">Recent payments</h3>
            <div className="divide-y divide-white/10 text-xs">
              {data.payments.slice(0, 4).map((p) => (
                <div key={p.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-bone font-medium">{p.memberName}</div>
                    <div className="text-[10px] text-mist">
                      {p.planName} · {p.method}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono text-bone">{money(p.paidAmount)}</div>
                    <div className={`text-[10px] ${p.status === "Paid" ? "text-emerald-400" : "text-gold"}`}>
                      {p.status}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
            <h3 className="text-base font-medium mb-3">Trainer overview</h3>
            <div className="divide-y divide-white/10 text-xs">
              {data.trainers.map((t) => (
                <div key={t.id} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="text-bone font-medium">{t.name}</div>
                    <div className="text-[10px] text-mist">{t.specialty}</div>
                  </div>
                  <span className="font-mono text-gold">
                    {data.members.filter((m) => m.trainerId === t.id).length} clients
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
            <h3 className="text-base font-medium mb-3">Membership breakdown</h3>
            <div className="divide-y divide-white/10 text-xs">
              {data.plans.map((p) => (
                <div key={p.id} className="py-2.5 flex justify-between">
                  <span>
                    {p.name} · {money(p.price)}
                  </span>
                  <span className="font-mono text-gold">
                    {data.members.filter((m) => m.planId === p.id).length} members
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
