import type { DemoRole, DemoSession } from "./types";

export type DemoAccount = {
  email: string;
  password: string;
  role: DemoRole;
  name: string;
  label: string;
  trainerId?: string;
  memberId?: string;
};

export const demoAccounts: DemoAccount[] = [
  {
    email: "admin@ironhaus.demo",
    password: "demo-club-pass",
    role: "admin",
    name: "IRONHAUS Owner",
    label: "Admin / Owner",
  },
  {
    email: "frontdesk@ironhaus.demo",
    password: "demo-club-pass",
    role: "receptionist",
    name: "Priya Sharma",
    label: "Receptionist",
  },
  {
    email: "trainer@ironhaus.demo",
    password: "demo-club-pass",
    role: "trainer",
    name: "Rohan Kapoor",
    label: "Head Trainer",
    trainerId: "TR-01",
  },
  {
    email: "member@ironhaus.demo",
    password: "demo-club-pass",
    role: "member",
    name: "Aarav Mehta",
    label: "Member (Aarav Mehta)",
    memberId: "MB-1001",
  },
];

export function authenticateDemoAccount(
  email: string,
  password: string,
): DemoSession | null {
  const normalized = email.trim().toLowerCase();
  const account = demoAccounts.find(
    (item) => item.email.toLowerCase() === normalized && item.password === password,
  );
  if (!account) return null;
  return {
    kind: "demo",
    userId: account.email,
    email: account.email,
    name: account.name,
    role: account.role,
    trainerId: account.trainerId,
    memberId: account.memberId,
  };
}
