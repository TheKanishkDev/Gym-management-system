"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { DemoMember, DemoPayment, DemoProgress, DemoStore, DemoWorkout } from "@/lib/demo/types";
import { createDemoStore } from "@/lib/demo/seed";

const STORAGE_KEY = "neeraj-demo-data-v1";
type DemoData = DemoStore & {
  ready: boolean;
  addMember: (input: Pick<DemoMember, "name" | "phone" | "email" | "planId" | "trainerId" | "birthDate" | "gender" | "address" | "emergencyContact" | "startDate" | "expiry" | "status" | "heightCm" | "weightKg" | "fitnessGoal" | "medicalNotes" | "injuries" | "notes">) => DemoMember;
  updateMember: (id: string, changes: Partial<DemoMember>) => void;
  checkIn: (memberId: string, source?: "Manual" | "QR") => void;
  checkOut: (memberId: string) => void;
  addPayment: (input: Omit<DemoPayment, "id" | "createdAt" | "status">) => DemoPayment;
  addWorkout: (input: Omit<DemoWorkout, "id">) => void;
  updateWorkout: (id: string, input: Omit<DemoWorkout, "id">) => void;
  toggleSet: (key: string, memberId: string, workoutId: string, totalSets: number) => void;
  addProgress: (input: Omit<DemoProgress, "id">) => void;
  reset: () => void;
};
const Context = createContext<DemoData | null>(null);

export function DemoDataProvider({ children }: Readonly<{ children: React.ReactNode }>) {
  const [store, setStore] = useState<DemoStore>(() => createDemoStore());
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as DemoStore;
          if (parsed.version === 1 && Array.isArray(parsed.members) && Array.isArray(parsed.payments)) setStore(parsed);
        }
      } catch { try { window.localStorage.removeItem(STORAGE_KEY); } catch { /* Storage may be unavailable. */ } }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => { if (ready) { try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch { /* Demo remains usable for this session. */ } } }, [store, ready]);
  const addMember = useCallback((input: Pick<DemoMember, "name" | "phone" | "email" | "planId" | "trainerId" | "birthDate" | "gender" | "address" | "emergencyContact" | "startDate" | "expiry" | "status" | "heightCm" | "weightKg" | "fitnessGoal" | "medicalNotes" | "injuries" | "notes">) => {
    const plan = store.plans.find((entry) => entry.id === input.planId) ?? store.plans[0];
    const trainer = store.trainers.find((entry) => entry.id === input.trainerId) ?? store.trainers[0];
    const id = `MB-${Math.max(1000, ...store.members.map((m) => Number(m.id.replace("MB-", "")) || 0)) + 1}`;
    const member: DemoMember = { ...input, id, initials: input.name.split(/\s+/).slice(0, 2).map((n) => n[0]).join("").toUpperCase(), joined: new Date().toISOString().slice(0, 10), plan: `${plan.name} · ${plan.durationMonths} ${plan.durationMonths === 1 ? "month" : "months"}`, amount: plan.price, discount: 0, paymentStatus: "Due", paymentMethod: "UPI", trainerId: trainer.id, trainer: trainer.name, attendanceHistory: [] };
    setStore((current) => ({ ...current, members: [member, ...current.members], trainers: current.trainers.map((t) => t.id === trainer.id ? { ...t, assignedMemberIds: [...t.assignedMemberIds, id] } : t) }));
    return member;
  }, [store.plans, store.trainers, store.members]);
  const updateMember = useCallback((id: string, changes: Partial<DemoMember>) => setStore(current => ({ ...current, members: current.members.map(m => m.id === id ? { ...m, ...changes } : m) })), []);
  const checkIn = useCallback((memberId: string, source: "Manual" | "QR" = "Manual") => setStore((current) => {
    if (current.attendance.some((item) => item.memberId === memberId && !item.checkedOutAt)) return current;
    const member = current.members.find((item) => item.id === memberId);
    if (!member || member.status === "Paused" || member.status === "Expired") return current;
    const now = new Date().toISOString();
    return { ...current, attendance: [{ id: `AT-${Date.now()}`, memberId, memberName: member.name, date: now.slice(0, 10), checkedInAt: now, checkedOutAt: null, source }, ...current.attendance], members: current.members.map((m) => m.id === memberId ? { ...m, attendanceHistory: [now, ...m.attendanceHistory] } : m) };
  }), []);
  const checkOut = useCallback((memberId: string) => setStore((current) => ({ ...current, attendance: current.attendance.map((item) => item.memberId === memberId && !item.checkedOutAt ? { ...item, checkedOutAt: new Date().toISOString() } : item) })), []);
  const addPayment = useCallback((input: Omit<DemoPayment, "id" | "createdAt" | "status">) => {
    const payment: DemoPayment = { ...input, id: `DEMO-${Date.now()}`, createdAt: new Date().toISOString(), status: "Paid" };
    setStore((current) => ({ ...current, payments: [payment, ...current.payments], members: current.members.map((m) => m.id === input.memberId ? { ...m, paymentStatus: "Paid", paymentMethod: input.method } : m) }));
    return payment;
  }, []);
  const addWorkout = useCallback((input: Omit<DemoWorkout, "id">) => setStore(current => ({ ...current, workouts: [{ ...input, id: `WO-${Date.now()}` }, ...current.workouts] })), []);
  const updateWorkout = useCallback((id: string, input: Omit<DemoWorkout, "id">) => setStore(current => ({ ...current, workouts: current.workouts.map(w => w.id === id ? { ...input, id } : w) })), []);
  const toggleSet = useCallback((key: string, memberId: string, workoutId: string, totalSets: number) => setStore(current => {
    const completedSets = { ...current.completedSets, [key]: current.completedSets[key]?.length ? [] : ["done"] };
    const prefix = `${memberId}:${new Date().toISOString().slice(0, 10)}:${workoutId}:`;
    const count = Object.entries(completedSets).filter(([setKey, value]) => setKey.startsWith(prefix) && value.includes("done")).length;
    const completedWorkoutDates = { ...(current.completedWorkoutDates ?? {}) };
    const dates = completedWorkoutDates[memberId] ?? [];
    const date = new Date().toISOString().slice(0, 10);
    completedWorkoutDates[memberId] = count >= totalSets ? Array.from(new Set([...dates, date])) : dates.filter(item => item !== date);
    return { ...current, completedSets, completedWorkoutDates };
  }), []);
  const addProgress = useCallback((input: Omit<DemoProgress, "id">) => setStore(current => ({ ...current, progress: [{ ...input, id: `PR-${Date.now()}` }, ...current.progress] })), []);
  const reset = useCallback(() => { const fresh = createDemoStore(); setStore(fresh); }, []);
  const value = useMemo(() => ({ ...store, ready, addMember, updateMember, checkIn, checkOut, addPayment, addWorkout, updateWorkout, toggleSet, addProgress, reset }), [store, ready, addMember, updateMember, checkIn, checkOut, addPayment, addWorkout, updateWorkout, toggleSet, addProgress, reset]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDemoData(): DemoData { const value = useContext(Context); if (!value) throw new Error("useDemoData requires DemoDataProvider"); return value; }
