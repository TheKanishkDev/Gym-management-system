"use client";

import { ProtectedLayout } from "@/features/auth/protected-layout";
import { useAuth } from "@/features/auth/auth-provider";
import { WorkspaceDashboard } from "@/features/platform/workspace";

function DashboardContent() {
  const { session } = useAuth();
  return session ? <WorkspaceDashboard session={session}/> : null;
}

export default function DashboardPage() {
  return <ProtectedLayout><DashboardContent/></ProtectedLayout>;
}
