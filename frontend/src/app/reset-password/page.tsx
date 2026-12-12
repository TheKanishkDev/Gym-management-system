import Link from "next/link";

import { AuthCard } from "@/features/auth/auth-card";
import { ResetPasswordForm } from "@/features/auth/recovery-form";

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <AuthCard title="Set a new password" description="Choose a strong password for your account. Recovery links are one-time and expire after 30 minutes.">
    <ResetPasswordForm token={token ?? ""} />
    <Link href="/login" className="mt-5 block text-center text-sm font-medium text-accent-dark hover:underline">Return to sign in</Link>
  </AuthCard>;
}
