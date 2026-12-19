"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type {
  DemoExpense,
  DemoGymSettings,
  DemoMember,
  DemoNotification,
  DemoPayment,
  DemoProgress,
  DemoStore,
  DemoWorkout,
} from "@/lib/demo/types";
import { createDemoStore } from "@/lib/demo/seed";

const STORAGE_KEY = "ironhaus-demo-data-v2";

type AddMemberInput = Pick<
  DemoMember,
  | "name"
  | "phone"
  | "email"
  | "planId"
  | "trainerId"
  | "birthDate"
  | "gender"
  | "address"
  | "emergencyContact"
  | "startDate"
  | "expiry"
  | "status"
  | "heightCm"
  | "weightKg"
  | "fitnessGoal"
  | "medicalNotes"
  | "injuries"
  | "notes"
>;

type DemoData = DemoStore & {
  ready: boolean;
  addMember: (input: AddMemberInput) => DemoMember;
  updateMember: (id: string, changes: Partial<DemoMember>) => void;
  checkIn: (memberId: string, source?: "Manual" | "QR") => boolean;
  checkOut: (memberId: string) => void;
  addPayment: (input: Omit<DemoPayment, "id" | "createdAt" | "status">) => DemoPayment;
  markPaymentPaid: (id: string) => void;
  addWorkout: (input: Omit<DemoWorkout, "id">) => void;
  updateWorkout: (id: string, input: Omit<DemoWorkout, "id">) => void;
  toggleSet: (key: string, memberId: string, workoutId: string, totalSets: number) => void;
  addProgress: (input: Omit<DemoProgress, "id">) => void;
  addExpense: (input: Omit<DemoExpense, "id">) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  pushNotification: (input: Omit<DemoNotification, "id" | "unread" | "time">) => void;
  updateSettings: (changes: Partial<DemoGymSettings>) => void;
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
          if (parsed.version === 2 && Array.isArray(parsed.members) && Array.isArray(parsed.payments)) {
            setStore(parsed);
          }
        }
      } catch {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* Storage may be unavailable. */
        }
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
      } catch {
        /* Demo remains usable for this session. */
      }
    }
  }, [store, ready]);

  const addMember = useCallback(
    (input: AddMemberInput) => {
      const plan = store.plans.find((entry) => entry.id === input.planId) ?? store.plans[0];
      const trainer = store.trainers.find((entry) => entry.id === input.trainerId) ?? store.trainers[0];
      const nextNum = Math.max(1000, ...store.members.map((m) => Number(m.id.replace("MB-", "")) || 0)) + 1;
      const id = `MB-${nextNum}`;
      const member: DemoMember = {
        ...input,
        id,
        initials: input.name
          .split(/\s+/)
          .slice(0, 2)
          .map((n) => n[0])
          .join("")
          .toUpperCase(),
        joined: new Date().toISOString().slice(0, 10),
        plan: `${plan.name} · ${plan.durationMonths} ${plan.durationMonths === 1 ? "month" : "months"}`,
        amount: plan.price,
        discount: 0,
        paymentStatus: "Due",
        paymentMethod: "UPI",
        trainerId: trainer.id,
        trainer: trainer.name,
        attendanceHistory: [],
      };
      setStore((current) => ({
        ...current,
        members: [member, ...current.members],
        trainers: current.trainers.map((t) =>
          t.id === trainer.id ? { ...t, assignedMemberIds: [...t.assignedMemberIds, id] } : t,
        ),
        notifications: [
          {
            id: `NT-${Date.now()}`,
            title: "New member registered",
            detail: `${member.name} (${member.id}) joined on ${plan.name}`,
            time: "Just now",
            kind: "Activity",
            unread: true,
          },
          ...current.notifications,
        ],
      }));
      return member;
    },
    [store.plans, store.trainers, store.members],
  );

  const updateMember = useCallback((id: string, changes: Partial<DemoMember>) => {
    setStore((current) => {
      const prev = current.members.find((m) => m.id === id);
      const nextMembers = current.members.map((m) => (m.id === id ? { ...m, ...changes } : m));
      let nextTrainers = current.trainers;
      if (changes.trainerId && prev && changes.trainerId !== prev.trainerId) {
        nextTrainers = current.trainers.map((t) => {
          const without = t.assignedMemberIds.filter((mid) => mid !== id);
          return t.id === changes.trainerId ? { ...t, assignedMemberIds: [...without, id] } : { ...t, assignedMemberIds: without };
        });
      }
      return { ...current, members: nextMembers, trainers: nextTrainers };
    });
  }, []);

  const checkIn = useCallback((memberId: string, source: "Manual" | "QR" = "Manual") => {
    let ok = false;
    setStore((current) => {
      if (current.attendance.some((item) => item.memberId === memberId && !item.checkedOutAt)) return current;
      const member = current.members.find((item) => item.id === memberId);
      if (!member || member.status === "Paused" || member.status === "Expired") return current;
      ok = true;
      const now = new Date().toISOString();
      return {
        ...current,
        attendance: [
          {
            id: `AT-${Date.now()}`,
            memberId,
            memberName: member.name,
            date: now.slice(0, 10),
            checkedInAt: now,
            checkedOutAt: null,
            source,
          },
          ...current.attendance,
        ],
        members: current.members.map((m) =>
          m.id === memberId ? { ...m, attendanceHistory: [now, ...m.attendanceHistory] } : m,
        ),
      };
    });
    return ok;
  }, []);

  const checkOut = useCallback((memberId: string) => {
    setStore((current) => ({
      ...current,
      attendance: current.attendance.map((item) =>
        item.memberId === memberId && !item.checkedOutAt
          ? { ...item, checkedOutAt: new Date().toISOString() }
          : item,
      ),
    }));
  }, []);

  const addPayment = useCallback((input: Omit<DemoPayment, "id" | "createdAt" | "status">) => {
    const payment: DemoPayment = {
      ...input,
      id: `IH-${Math.floor(10000 + (Date.now() % 90000))}`,
      createdAt: new Date().toISOString(),
      status: "Paid",
    };
    setStore((current) => ({
      ...current,
      payments: [payment, ...current.payments],
      members: current.members.map((m) =>
        m.id === input.memberId ? { ...m, paymentStatus: "Paid", paymentMethod: input.method } : m,
      ),
      notifications: [
        {
          id: `NT-${Date.now()}`,
          title: "Payment received",
          detail: `₹${payment.paidAmount.toLocaleString("en-IN")} from ${payment.memberName} via ${payment.method}`,
          time: "Just now",
          kind: "Payment",
          unread: true,
        },
        ...current.notifications,
      ],
    }));
    return payment;
  }, []);

  const markPaymentPaid = useCallback((id: string) => {
    setStore((current) => {
      const target = current.payments.find((p) => p.id === id);
      if (!target || target.status === "Paid") return current;
      return {
        ...current,
        payments: current.payments.map((p) => (p.id === id ? { ...p, status: "Paid" } : p)),
        members: current.members.map((m) =>
          m.id === target.memberId ? { ...m, paymentStatus: "Paid" } : m,
        ),
      };
    });
  }, []);

  const addWorkout = useCallback((input: Omit<DemoWorkout, "id">) => {
    setStore((current) => ({
      ...current,
      workouts: [{ ...input, id: `WO-${Date.now()}` }, ...current.workouts],
    }));
  }, []);

  const updateWorkout = useCallback((id: string, input: Omit<DemoWorkout, "id">) => {
    setStore((current) => ({
      ...current,
      workouts: current.workouts.map((w) => (w.id === id ? { ...input, id } : w)),
    }));
  }, []);

  const toggleSet = useCallback(
    (key: string, memberId: string, workoutId: string, totalSets: number) => {
      setStore((current) => {
        const completedSets = {
          ...current.completedSets,
          [key]: current.completedSets[key]?.length ? [] : ["done"],
        };
        const date = new Date().toISOString().slice(0, 10);
        const prefix = `${memberId}:${date}:${workoutId}:`;
        const count = Object.entries(completedSets).filter(
          ([setKey, value]) => setKey.startsWith(prefix) && value.includes("done"),
        ).length;
        const completedWorkoutDates = { ...(current.completedWorkoutDates ?? {}) };
        const dates = completedWorkoutDates[memberId] ?? [];
        completedWorkoutDates[memberId] =
          totalSets > 0 && count >= totalSets
            ? Array.from(new Set([...dates, date]))
            : dates.filter((item) => item !== date);
        return { ...current, completedSets, completedWorkoutDates };
      });
    },
    [],
  );

  const addProgress = useCallback((input: Omit<DemoProgress, "id">) => {
    setStore((current) => ({
      ...current,
      progress: [{ ...input, id: `PR-${Date.now()}` }, ...current.progress],
    }));
  }, []);

  const addExpense = useCallback((input: Omit<DemoExpense, "id">) => {
    setStore((current) => ({
      ...current,
      expenses: [{ ...input, id: `EXP-${Date.now()}` }, ...current.expenses],
    }));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setStore((current) => ({
      ...current,
      notifications: current.notifications.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setStore((current) => ({
      ...current,
      notifications: current.notifications.map((n) => ({ ...n, unread: false })),
    }));
  }, []);

  const pushNotification = useCallback((input: Omit<DemoNotification, "id" | "unread" | "time">) => {
    setStore((current) => ({
      ...current,
      notifications: [
        { ...input, id: `NT-${Date.now()}`, unread: true, time: "Just now" },
        ...current.notifications,
      ],
    }));
  }, []);

  const updateSettings = useCallback((changes: Partial<DemoGymSettings>) => {
    setStore((current) => ({
      ...current,
      settings: { ...current.settings, ...changes },
    }));
  }, []);

  const reset = useCallback(() => {
    const fresh = createDemoStore();
    setStore(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      /* Ignore storage failure. */
    }
  }, []);

  const value = useMemo(
    () => ({
      ...store,
      ready,
      addMember,
      updateMember,
      checkIn,
      checkOut,
      addPayment,
      markPaymentPaid,
      addWorkout,
      updateWorkout,
      toggleSet,
      addProgress,
      addExpense,
      markNotificationRead,
      markAllNotificationsRead,
      pushNotification,
      updateSettings,
      reset,
    }),
    [
      store,
      ready,
      addMember,
      updateMember,
      checkIn,
      checkOut,
      addPayment,
      markPaymentPaid,
      addWorkout,
      updateWorkout,
      toggleSet,
      addProgress,
      addExpense,
      markNotificationRead,
      markAllNotificationsRead,
      pushNotification,
      updateSettings,
      reset,
    ],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useDemoData(): DemoData {
  const value = useContext(Context);
  if (!value) throw new Error("useDemoData requires DemoDataProvider");
  return value;
}
