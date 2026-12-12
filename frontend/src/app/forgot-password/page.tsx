import Link from "next/link";

import { AuthCard } from "@/features/auth/auth-card";
import { RecoveryForm } from "@/features/auth/recovery-form";

export default function ForgotPasswordPage() {
  return <AuthCard title="Recover your password" description="Enter your gym and account identifier. If a verified email is available, recovery instructions will be sent there.">
    <RecoveryForm />
    <Link href="/login" className="mt-5 block text-center text-sm font-medium text-accent-dark hover:underline">Return to sign in</Link>
  </AuthCard>;
}
