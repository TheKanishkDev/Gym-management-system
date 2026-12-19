import { OsShell } from "@/features/os/os-shell";

export default function ReceptionLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <OsShell role="receptionist">{children}</OsShell>;
}
