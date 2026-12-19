import { OsShell } from "@/features/os/os-shell";

export default function TrainerLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <OsShell role="trainer">{children}</OsShell>;
}
