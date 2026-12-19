"use client";

import { useState, type FormEvent } from "react";
import type { DemoExpenseCategory, DemoPayment, DemoPaymentMethod } from "@/lib/demo/types";
import { useDemoData } from "@/features/demo/data-provider";
import { useBrand } from "@/features/ironhaus/brand-context";
import { GoldBarChart, GoldLineChart } from "./os-charts";

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);

const inputCls =
  "w-full bg-[#08090b] border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-bone focus:outline-none focus:border-gold";

export function AttendanceDesk() {
  const data = useDemoData();
  const { showToast } = useBrand();
  const [query, setQuery] = useState("");

  const found = data.members
    .filter((m) => `${m.name} ${m.id} ${m.phone}`.toLowerCase().includes(query.toLowerCase()))
    .slice(0, 12);

  const activeCount = data.attendance.filter((a) => !a.checkedOutAt).length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-lg font-medium">Live Front-Desk Attendance</h2>
            <p className="text-xs text-mist mt-0.5">
              Manual or simulated QR check-in. Paused/Expired memberships are blocked automatically.
            </p>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] text-emerald-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
            {activeCount} on floor
          </span>
        </div>

        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search member name, ID or phone…"
          className={`${inputCls} max-w-md mb-4`}
        />

        <div className="divide-y divide-white/10">
          {found.map((m) => {
            const active = data.attendance.find((a) => a.memberId === m.id && !a.checkedOutAt);
            const blocked = m.status === "Paused" || m.status === "Expired";
            return (
              <div key={m.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-bone">
                    {m.name}{" "}
                    <span className="font-mono text-[10px] text-mist ml-1">
                      {m.id} · {m.status}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-mist mt-0.5">
                    {active
                      ? `Checked in ${new Date(active.checkedInAt).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" })} (${active.source})`
                      : "Not currently checked in"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {active ? (
                    <button
                      type="button"
                      onClick={() => {
                        data.checkOut(m.id);
                        showToast(`Checked out ${m.name}`);
                      }}
                      className="rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-3.5 py-1.5 font-mono text-[10px] uppercase text-emerald-300 cursor-pointer"
                    >
                      Check Out
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={blocked}
                        onClick={() => {
                          if (data.checkIn(m.id, "Manual")) showToast(`Checked in ${m.name} (Manual)`);
                          else showToast("Cannot check in paused/expired member");
                        }}
                        className="rounded-xl border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase text-bone hover:border-gold cursor-pointer disabled:opacity-40"
                      >
                        Manual Check-In
                      </button>
                      <button
                        type="button"
                        disabled={blocked || !data.settings.allowQrCheckIn}
                        onClick={() => {
                          if (data.checkIn(m.id, "QR")) showToast(`Checked in ${m.name} (QR)`);
                          else showToast("Cannot check in paused/expired member");
                        }}
                        className="rounded-xl border border-gold/30 px-3 py-1.5 font-mono text-[10px] uppercase text-gold hover:bg-gold/10 cursor-pointer disabled:opacity-40"
                      >
                        Simulate QR
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
        <h3 className="text-base font-medium mb-3">Attendance Log</h3>
        <div className="divide-y divide-white/10 text-xs">
          {data.attendance.slice(0, 14).map((a) => (
            <div key={a.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-bone">
                {a.memberName} <span className="font-mono text-[10px] text-mist ml-1">{a.source}</span>
              </span>
              <span className="font-mono text-[10px] text-gold">
                {new Date(a.checkedInAt).toLocaleString("en-IN")}
                {a.checkedOutAt ? " · checked out" : " · inside"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PaymentDesk() {
  const data = useDemoData();
  const { brandName, showToast } = useBrand();
  const [memberId, setMemberId] = useState(data.members[0]?.id ?? "");
  const [method, setMethod] = useState<DemoPaymentMethod>("UPI");
  const [receipt, setReceipt] = useState<DemoPayment | null>(null);

  const selectedMember = data.members.find((m) => m.id === memberId) ?? data.members[0];
  const paidRev = data.payments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.paidAmount, 0);
  const pendingRev = data.payments.filter((p) => p.status === "Pending").reduce((s, p) => s + p.paidAmount, 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 space-y-4 no-print">
          <div>
            <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold">Simulated Payment Desk</div>
            <h2 className="text-lg font-medium mt-0.5">Record payment &amp; generate receipt</h2>
            <p className="text-xs text-mist mt-1">Local demo only — no payment gateway is connected.</p>
          </div>

          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Member
            <select value={memberId} onChange={(e) => setMemberId(e.target.value)} className={inputCls}>
              {data.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} · {m.id}
                </option>
              ))}
            </select>
          </label>

          {selectedMember && (
            <div className="rounded-xl bg-[#08090b] border border-white/10 p-4 text-xs flex justify-between items-center">
              <div>
                <div className="text-bone font-medium">{selectedMember.plan}</div>
                <div className="text-mist font-mono text-[10px] mt-0.5">
                  Discount: {money(selectedMember.discount)}
                </div>
              </div>
              <div className="font-mono text-lg text-gold font-medium">
                {money(selectedMember.amount - selectedMember.discount)}
              </div>
            </div>
          )}

          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Payment Method
            <select value={method} onChange={(e) => setMethod(e.target.value as DemoPaymentMethod)} className={inputCls}>
              <option>UPI</option>
              <option>Cash</option>
              <option>Card</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => {
              if (!selectedMember) return;
              const p = data.addPayment({
                memberId: selectedMember.id,
                memberName: selectedMember.name,
                planName: selectedMember.plan,
                amount: selectedMember.amount,
                discount: selectedMember.discount,
                paidAmount: selectedMember.amount - selectedMember.discount,
                method,
              });
              setReceipt(p);
              showToast(`Receipt ${p.id} created`);
            }}
            className="w-full btn-gold rounded-xl py-3 font-mono text-[10px] font-medium uppercase tracking-[0.16em] cursor-pointer"
          >
            Mark Paid &amp; Create Receipt
          </button>
        </section>

        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-gold">
                {data.settings.gymName || brandName} · Digital Receipt
              </div>
              <h3 className="text-lg font-medium mt-0.5">
                {receipt ? "Payment Received" : "Select or create a receipt"}
              </h3>
            </div>
            {receipt && (
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print rounded-xl border border-gold/30 px-3.5 py-1.5 font-mono text-[10px] uppercase text-gold hover:bg-gold/10 cursor-pointer"
              >
                Print Receipt
              </button>
            )}
          </div>
          {receipt ? (
            <div className="rounded-xl bg-[#08090b] border border-gold/25 p-5 space-y-3 text-xs">
              {[
                ["Receipt ID", receipt.id],
                ["Member", `${receipt.memberName} (${receipt.memberId})`],
                ["Plan", receipt.planName],
                ["Method", receipt.method],
                ["Amount Paid", money(receipt.paidAmount)],
                ["Date", new Date(receipt.createdAt).toLocaleString("en-IN")],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 border-b border-white/10 pb-2 last:border-0 last:pb-0">
                  <span className="font-mono text-[10px] uppercase text-mist">{k}</span>
                  <span className="font-mono text-bone text-right">{v}</span>
                </div>
              ))}
              <p className="pt-2 font-mono text-[10px] text-mist">{data.settings.receiptFooterNote}</p>
            </div>
          ) : (
            <div className="rounded-xl bg-[#08090b] border border-white/10 p-8 text-center text-xs text-mist">
              Record a payment on the left or click &ldquo;Receipt&rdquo; on any paid ledger row below to preview &amp; print.
            </div>
          )}
        </section>
      </div>

      <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 no-print">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h3 className="text-lg font-medium">Payments &amp; Revenue Ledger</h3>
            <p className="text-xs text-mist">Mark pending invoices paid to update live revenue.</p>
          </div>
          <div className="flex items-center gap-4 font-mono text-xs">
            <span className="text-emerald-400">Paid: {money(paidRev)}</span>
            <span className="text-gold">Pending: {money(pendingRev)}</span>
          </div>
        </div>
        <div className="divide-y divide-white/10">
          {data.payments.map((p) => (
            <div key={p.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-bone">{p.memberName}</div>
                <div className="font-mono text-[10px] text-mist">
                  {p.id} · {p.planName} · {p.method}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm text-bone">{money(p.paidAmount)}</span>
                {p.status === "Paid" ? (
                  <button
                    type="button"
                    onClick={() => setReceipt(p)}
                    className="rounded-full bg-emerald-500/15 px-3 py-1 font-mono text-[10px] text-emerald-300 cursor-pointer hover:bg-emerald-500/25"
                  >
                    Receipt
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      data.markPaymentPaid(p.id);
                      showToast(`Marked ${p.memberName}'s invoice paid`);
                    }}
                    className="rounded-full bg-gold px-3 py-1 font-mono text-[10px] font-medium text-obsidian cursor-pointer"
                  >
                    Mark Paid
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function ExpensesView() {
  const data = useDemoData();
  const { showToast } = useBrand();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DemoExpenseCategory>("Maintenance");
  const [vendor, setVendor] = useState("");
  const [amount, setAmount] = useState("");
  const [filterCat, setFilterCat] = useState("All");

  const total = data.expenses.reduce((s, e) => s + e.amount, 0);
  const byCat = Object.entries(
    data.expenses.reduce<Record<string, number>>((acc, e) => {
      acc[e.category] = (acc[e.category] ?? 0) + e.amount;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!title.trim() || Number.isNaN(num) || num <= 0) return;
    data.addExpense({
      title: title.trim(),
      category,
      vendor: vendor.trim() || "Club Vendor",
      amount: num,
      date: new Date().toISOString().slice(0, 10),
      status: "Recorded",
    });
    setTitle("");
    setVendor("");
    setAmount("");
    showToast("Expense recorded");
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">Total expenses</div>
          <div className="text-2xl font-semibold mt-2 text-gold">{money(total)}</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">Largest category</div>
          <div className="text-2xl font-semibold mt-2">{byCat[0]?.[0] ?? "—"}</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">Pending review</div>
          <div className="text-2xl font-semibold mt-2">{data.expenses.filter((e) => e.status === "Pending").length}</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">Entries tracked</div>
          <div className="text-2xl font-semibold mt-2">{data.expenses.length}</div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <form onSubmit={handleAdd} className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 space-y-3">
          <h3 className="text-base font-medium mb-1">Add Operating Expense</h3>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title (e.g. Kettlebell set)" className={inputCls} />
          <div className="grid grid-cols-2 gap-3">
            <select value={category} onChange={(e) => setCategory(e.target.value as DemoExpenseCategory)} className={inputCls}>
              {["Rent", "Salaries", "Utilities", "Equipment", "Maintenance", "Cleaning", "Other"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <input required type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Amount (₹)" className={inputCls} />
          </div>
          <input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="Vendor name" className={inputCls} />
          <button type="submit" className="w-full btn-gold rounded-xl py-2.5 font-mono text-[10px] font-medium uppercase cursor-pointer">
            Record Expense
          </button>
        </form>

        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 space-y-4">
          <h3 className="text-base font-medium">Spend by Category</h3>
          {byCat.map(([cat, amt]) => {
            const pct = total > 0 ? Math.round((amt / total) * 100) : 0;
            return (
              <div key={cat}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-bone">{cat}</span>
                  <span className="font-mono text-gold">{money(amt)} ({pct}%)</span>
                </div>
                <div className="h-1.5 rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gold" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-base font-medium">Recent Expenses</h3>
          <select value={filterCat} onChange={(e) => setFilterCat(e.target.value)} className={`${inputCls} w-44`}>
            <option>All</option>
            {["Rent", "Salaries", "Utilities", "Equipment", "Maintenance", "Cleaning", "Other"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="divide-y divide-white/10 text-xs">
          {data.expenses
            .filter((e) => filterCat === "All" || e.category === filterCat)
            .map((e) => (
              <div key={e.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-bone font-medium">{e.title}</div>
                  <div className="font-mono text-[10px] text-mist">{e.vendor} · {e.date} · {e.category}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-bone">{money(e.amount)}</span>
                  <span className={`px-2 py-0.5 rounded-full font-mono text-[9px] ${e.status === "Recorded" ? "bg-emerald-500/15 text-emerald-300" : "bg-gold/15 text-gold"}`}>
                    {e.status}
                  </span>
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}

export function ReportsView() {
  const data = useDemoData();
  const paidRev = data.payments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.paidAmount, 0);
  const totalExp = data.expenses.reduce((s, e) => s + e.amount, 0);
  const activeCount = data.members.filter((m) => m.status === "Active").length;
  const activePct = data.members.length ? Math.round((activeCount / data.members.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">Recorded Revenue</div>
          <div className="text-2xl font-semibold mt-2 text-gold">{money(paidRev)}</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">Operating Costs</div>
          <div className="text-2xl font-semibold mt-2">{money(totalExp)}</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">Active Retention</div>
          <div className="text-2xl font-semibold mt-2 text-emerald-400">{activePct}%</div>
        </div>
        <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-5">
          <div className="text-xs text-mist">Today&apos;s Check-Ins</div>
          <div className="text-2xl font-semibold mt-2">{data.attendance.length}</div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium">Revenue Trend (Demo Projection)</h3>
          <p className="text-xs text-mist mb-4">Illustrative 6-month trajectory anchored to live store</p>
          <GoldLineChart
            values={[
              Math.round(paidRev * 0.62),
              Math.round(paidRev * 0.71),
              Math.round(paidRev * 0.69),
              Math.round(paidRev * 0.84),
              Math.round(paidRev * 0.91),
              paidRev || 50000,
            ]}
            labels={["JUL", "AUG", "SEP", "OCT", "NOV", "DEC"]}
          />
        </section>

        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium">Membership Mix</h3>
          <p className="text-xs text-mist mb-4">Live count by tier from local store</p>
          <GoldBarChart
            values={data.plans.map((p) => data.members.filter((m) => m.planId === p.id).length)}
            labels={data.plans.map((p) => p.name)}
          />
        </section>

        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium">Attendance Rhythm</h3>
          <p className="text-xs text-mist mb-4">Weekly demo floor visits</p>
          <GoldLineChart values={[14, 19, 17, 22, 20, 26, data.attendance.length]} labels={["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]} color="#4ec48b" />
        </section>

        <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6">
          <h3 className="text-base font-medium">Coach Workload</h3>
          <p className="text-xs text-mist mb-4">Assigned members per trainer</p>
          <GoldBarChart
            values={data.trainers.map((t) => data.members.filter((m) => m.trainerId === t.id).length)}
            labels={data.trainers.map((t) => t.initials)}
          />
        </section>
      </div>
    </div>
  );
}

export function NotificationsView() {
  const data = useDemoData();
  const [unreadOnly, setUnreadOnly] = useState(false);
  const list = data.notifications.filter((n) => !unreadOnly || n.unread);

  return (
    <div className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h2 className="text-lg font-medium">Notifications &amp; Alerts</h2>
          <p className="text-xs text-mist">Renewals, payment updates, birthdays, and floor alerts.</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setUnreadOnly((v) => !v)}
            className="rounded-xl border border-white/15 px-3.5 py-1.5 font-mono text-[10px] uppercase text-bone hover:border-gold cursor-pointer"
          >
            {unreadOnly ? "Show All" : "Unread Only"}
          </button>
          <button
            type="button"
            onClick={data.markAllNotificationsRead}
            className="rounded-xl border border-gold/30 px-3.5 py-1.5 font-mono text-[10px] uppercase text-gold hover:bg-gold/10 cursor-pointer"
          >
            Mark All Read
          </button>
        </div>
      </div>

      <div className="divide-y divide-white/10">
        {list.map((n) => (
          <div key={n.id} className="py-4 flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                {n.unread && <span className="w-2 h-2 rounded-full bg-gold" />}
                <span className="text-sm font-medium text-bone">{n.title}</span>
                <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] text-mist uppercase">
                  {n.kind}
                </span>
              </div>
              <p className="text-xs text-mist mt-1">{n.detail}</p>
              <p className="font-mono text-[10px] text-mist/70 mt-1">{n.time}</p>
            </div>
            {n.unread && (
              <button
                type="button"
                onClick={() => data.markNotificationRead(n.id)}
                className="shrink-0 font-mono text-[10px] uppercase text-gold hover:underline cursor-pointer"
              >
                Mark read
              </button>
            )}
          </div>
        ))}
        {list.length === 0 && <p className="py-8 text-center text-xs text-mist">All caught up.</p>}
      </div>
    </div>
  );
}

export function SettingsView() {
  const data = useDemoData();
  const { applyBrand, showToast } = useBrand();
  const [form, setForm] = useState(data.settings);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    data.updateSettings(form);
    applyBrand(form.gymName, form.city, form.accentHex);
    showToast("Club settings saved to local demo");
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 space-y-4">
        <h2 className="text-lg font-medium">Club Identity &amp; Profile</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Gym Name
            <input value={form.gymName} onChange={(e) => setForm({ ...form, gymName: e.target.value })} className={inputCls} />
          </label>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            City
            <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className={inputCls} />
          </label>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist sm:col-span-2">
            Address
            <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} />
          </label>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Phone
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} />
          </label>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Concierge Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={inputCls} />
          </label>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Opening Hours
            <input value={form.openingHours} onChange={(e) => setForm({ ...form, openingHours: e.target.value })} className={inputCls} />
          </label>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Timezone
            <input value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })} className={inputCls} />
          </label>
        </div>
      </section>

      <section className="rounded-2xl bg-[#0e1014] border border-white/10 p-6 space-y-4">
        <h3 className="text-base font-medium">Operations &amp; Policies (Demo Config)</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Expiry Reminder (Days Before)
            <input
              type="number"
              min={1}
              max={60}
              value={form.reminderDaysBeforeExpiry}
              onChange={(e) => setForm({ ...form, reminderDaysBeforeExpiry: Number(e.target.value) })}
              className={inputCls}
            />
          </label>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist">
            Max Freeze Policy (Days)
            <input
              type="number"
              min={0}
              max={180}
              value={form.autoFreezePolicyDays}
              onChange={(e) => setForm({ ...form, autoFreezePolicyDays: Number(e.target.value) })}
              className={inputCls}
            />
          </label>
          <label className="flex items-center gap-3 text-xs text-bone sm:col-span-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.allowQrCheckIn}
              onChange={(e) => setForm({ ...form, allowQrCheckIn: e.target.checked })}
              className="accent-[#e0c28c]"
            />
            Allow simulated QR check-in at front desk &amp; member portal
          </label>
          <label className="grid gap-1.5 font-mono text-[10px] uppercase text-mist sm:col-span-2">
            Digital Receipt Footer Note
            <input
              value={form.receiptFooterNote}
              onChange={(e) => setForm({ ...form, receiptFooterNote: e.target.value })}
              className={inputCls}
            />
          </label>
        </div>
      </section>

      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-[10px] text-mist">
          Stored in local browser state for prototype preview. Backend gym-config APIs come next.
        </p>
        <button type="submit" className="btn-gold rounded-xl px-6 py-3 font-mono text-[10px] font-medium uppercase cursor-pointer">
          Save Settings
        </button>
      </div>
    </form>
  );
}
