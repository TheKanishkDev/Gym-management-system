import type { DemoRole, DemoSession } from "./types";

export type DemoAccount = {
  email: string;
  password: string;
  role: DemoRole;
  name: string;
  trainerId?: string;
  memberId?: string;
};

export const demoAccounts: DemoAccount[] = [
  { email: "admin@neerajfitness.demo", password: "admin123", role: "admin", name: "Neeraj Fitness Admin" },
  { email: "reception@neerajfitness.demo", password: "staff123", role: "receptionist", name: "Priya Sharma" },
  { email: "trainer@neerajfitness.demo", password: "trainer123", role: "trainer", name: "Rohan Kapoor", trainerId: "TR-01" },
  { email: "member@neerajfitness.demo", password: "member123", role: "member", name: "Aarav Mehta", memberId: "MB-1001" },
];

export function authenticateDemoAccount(email: string, password: string): DemoSession | null {
  if (process.env.NODE_ENV === "production") return null;
  const account = demoAccounts.find((item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.password === password);
  if (!account) return null;
  return { kind: "demo", userId: account.email, email: account.email, name: account.name, role: account.role, trainerId: account.trainerId, memberId: account.memberId };
}

