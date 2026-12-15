import { AuthCard } from "@/features/auth/auth-card";
import { LoginForm } from "@/features/auth/login-form";

export default function LoginPage() {
  return <AuthCard title="Welcome back." description="">
    <LoginForm />
  </AuthCard>;
}
