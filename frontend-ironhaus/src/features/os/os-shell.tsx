"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  Bell,
  CalendarCheck,
  ChartNoAxesCombined,
  CircleUserRound,
  ClipboardList,
  Clock3,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  ReceiptIndianRupee,
  Salad,
  Settings,
  TrendingUp,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { demoAccounts } from "@/lib/demo/accounts";
import type { DemoRole } from "@/lib/demo/types";
import { demoRolePath, useAuth } from "@/features/auth/auth-provider";
import { useDemoData } from "@/features/demo/data-provider";
import { useBrand } from "@/features/ironhaus/brand-context";

type NavItem = { label: string; href: string; icon: typeof LayoutDashboard };

const NAV_BY_ROLE: Record<DemoRole, NavItem[]> = {
  admin: [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Members", href: "/admin/members", icon: Users },
    { label: "Memberships", href: "/admin/memberships", icon: ClipboardList },
    { label: "Attendance Desk", href: "/admin/attendance", icon: CalendarCheck },
    { label: "Payments & Revenue", href: "/admin/payments", icon: ReceiptIndianRupee },
    { label: "Trainers & Plans", href: "/admin/trainers", icon: UserRound },
    { label: "Workouts", href: "/admin/workouts", icon: Dumbbell },
    { label: "Diet Plans", href: "/admin/diet-plans", icon: Salad },
    { label: "Progress", href: "/admin/progress", icon: TrendingUp },
    { label: "Expenses", href: "/admin/expenses", icon: Wallet },
    { label: "Reports", href: "/admin/reports", icon: ChartNoAxesCombined },
    { label: "Notifications", href: "/admin/notifications", icon: Bell },
    { label: "Settings", href: "/admin/settings", icon: Settings },
  ],
  receptionist: [
    { label: "Dashboard", href: "/reception", icon: LayoutDashboard },
    { label: "Members", href: "/reception/members", icon: Users },
    { label: "Attendance Desk", href: "/reception/attendance", icon: CalendarCheck },
    { label: "Memberships", href: "/reception/memberships", icon: ClipboardList },
    { label: "Payments & Receipts", href: "/reception/payments", icon: ReceiptIndianRupee },
    { label: "Notifications", href: "/reception/notifications", icon: Bell },
  ],
  trainer: [
    { label: "Coach Overview", href: "/trainer", icon: LayoutDashboard },
    { label: "Assigned Members", href: "/trainer/members", icon: Users },
    { label: "Workout Builder", href: "/trainer/workouts", icon: Dumbbell },
    { label: "Diet Plans", href: "/trainer/diet-plans", icon: Salad },
    { label: "Progress", href: "/trainer/progress", icon: TrendingUp },
  ],
  member: [
    { label: "My Overview", href: "/member", icon: LayoutDashboard },
    { label: "Workout", href: "/member/workout", icon: Dumbbell },
    { label: "Nutrition", href: "/member/nutrition", icon: Salad },
    { label: "Progress", href: "/member/progress", icon: TrendingUp },
    { label: "Attendance", href: "/member/attendance", icon: Clock3 },
    { label: "Payments & Plan", href: "/member/payments", icon: ReceiptIndianRupee },
    { label: "Profile", href: "/member/profile", icon: CircleUserRound },
  ],
};

const ROLE_SUBTITLE: Record<DemoRole, string> = {
  admin: "GYM MANAGEMENT OS",
  receptionist: "FRONT DESK OS",
  trainer: "COACH PORTAL",
  member: "MEMBER PORTAL",
};

export function OsShell({
  role,
  children,
}: Readonly<{ role: DemoRole; children: React.ReactNode }>) {
  const { demoSession, loading, signOut, startDemoSession } = useAuth();
  const { reset, notifications, settings } = useDemoData();
  const { brandName, brandInitials, showToast } = useBrand();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!demoSession) {
      router.replace("/login");
    } else if (demoSession.role !== role) {
      router.replace(demoRolePath(demoSession.role));
    }
  }, [demoSession, loading, role, router]);

  if (loading || !demoSession || demoSession.role !== role) {
    return (
      <div className="min-h-screen bg-[#08090b] text-bone flex flex-col items-center justify-center gap-3">
        <div className="w-11 h-11 rounded-xl border border-gold/40 bg-obsidian flex items-center justify-center font-display text-2xl text-gold">
          {brandInitials}
        </div>
        <p className="font-mono text-[10px] tracking-[0.26em] uppercase text-mist">
          Preparing your {brandName} workspace…
        </p>
      </div>
    );
  }

  const displayBrand = settings.gymName || brandName;
  const links = NAV_BY_ROLE[role];
  const unreadCount = notifications.filter((n) => n.unread).length;
  const switchTarget: DemoRole = role === "member" ? "admin" : "member";

  const greeting =
    role === "receptionist"
      ? "Front Desk · Live Check-In"
      : role === "trainer"
        ? `Coach Portal · ${demoSession.name}`
        : role === "member"
          ? `Good evening, ${demoSession.name.split(" ")[0]}.`
          : `Good evening, ${displayBrand} Owner`;

  const eyebrow =
    role === "member"
      ? `${displayBrand} · MEMBER #${demoSession.memberId ?? "MB-1001"}`
      : `${displayBrand} · LIVE DEMO DATA`;

  const handleSwitchRole = (targetRole: DemoRole) => {
    const account = demoAccounts.find((a) => a.role === targetRole);
    if (!account) return;
    startDemoSession({
      kind: "demo",
      userId: account.email,
      email: account.email,
      name: account.name,
      role: account.role,
      trainerId: account.trainerId,
      memberId: account.memberId,
    });
    router.push(demoRolePath(targetRole));
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#08090b] text-bone">
      <aside className="w-full lg:w-64 shrink-0 bg-[#0b0d10] border-b lg:border-b-0 lg:border-r border-white/10 p-5 flex flex-col justify-between no-print">
        <div>
          <div className="flex items-center justify-between lg:justify-start gap-3 pb-5 border-b border-white/10">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg border border-gold/40 flex items-center justify-center font-display text-base text-gold">
                {brandInitials}
              </span>
              <div>
                <div className="font-mono text-[11px] tracking-[0.18em] uppercase text-bone">
                  {displayBrand}
                </div>
                <div className="font-mono text-[8px] tracking-[0.18em] uppercase text-mist">
                  {ROLE_SUBTITLE[role]}
                </div>
              </div>
            </Link>
            <Link href="/" className="lg:hidden font-mono text-[10px] text-gold">
              Website ✕
            </Link>
          </div>

          <nav
            aria-label={`${role} navigation`}
            className="mt-4 flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0 font-mono text-[11px]"
          >
            {links.map(({ label, href, icon: Icon }) => {
              const isHome = href === `/${role === "receptionist" ? "reception" : role}`;
              const active = isHome
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 whitespace-nowrap transition-colors ${
                    active
                      ? "bg-white/10 text-bone"
                      : "text-mist hover:text-bone hover:bg-white/5"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`size-3.5 ${active ? "text-gold" : "text-mist"}`} />
                    {label}
                  </span>
                  {label === "Notifications" && unreadCount > 0 && (
                    <span className="rounded-full bg-gold px-1.5 py-0.5 text-[9px] font-semibold text-obsidian">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block pt-5 border-t border-white/10 space-y-2">
          <div className="grid grid-cols-2 gap-1.5 pb-1">
            {(["admin", "receptionist", "trainer", "member"] as DemoRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => handleSwitchRole(r)}
                className={`rounded-lg border py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] cursor-pointer transition-colors ${
                  r === role
                    ? "border-gold/50 bg-gold/15 text-gold"
                    : "border-white/10 text-mist hover:text-bone hover:border-white/25"
                }`}
              >
                {r === "receptionist" ? "Desk" : r}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleSwitchRole(switchTarget)}
            className="w-full rounded-xl border border-gold/30 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-gold hover:bg-gold/10 cursor-pointer"
          >
            {role === "member" ? "Switch to Owner Admin" : "Switch to Member App"}
          </button>
          <Link
            href="/"
            className="block text-center w-full rounded-xl border border-white/10 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-mist hover:text-bone"
          >
            ← Back to Website
          </Link>
        </div>
      </aside>

      <main className="flex-1 p-6 sm:p-8 lg:p-10 bg-[#08090b] min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10 no-print">
          <div>
            <div className="font-mono text-[10px] tracking-[0.2em] uppercase text-gold">{eyebrow}</div>
            <h1 className="text-2xl sm:text-3xl font-semibold mt-1">{greeting}</h1>
          </div>
          <div className="flex items-center gap-2.5">
            {role === "admin" && (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Reset all local demo data to its original sample state?")) {
                    reset();
                    showToast("Demo data reset");
                  }
                }}
                className="px-3.5 py-2 rounded-xl border border-white/15 font-mono text-[10px] uppercase text-mist hover:text-bone cursor-pointer"
              >
                Reset Data
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await signOut();
                router.replace("/login");
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/15 font-mono text-[10px] uppercase text-bone hover:border-gold cursor-pointer"
            >
              <LogOut className="size-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}
