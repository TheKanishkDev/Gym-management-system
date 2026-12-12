import Link from "next/link";

import { AuthCard } from "@/features/auth/auth-card";
import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return <AuthCard title="Sign in to your gym" description="Use your gym slug and the email or phone linked to your account.">
    <LoginForm />
    <p className="mt-5 border-t border-line pt-4 text-center text-xs leading-5 text-muted">Access is scoped to the gym you select. Your account is checked by the server for every protected request.</p>
    <Link href="/" className="mt-4 block text-center text-sm text-muted hover:text-accent-dark">Back to overview</Link>
  </AuthCard>;
}
