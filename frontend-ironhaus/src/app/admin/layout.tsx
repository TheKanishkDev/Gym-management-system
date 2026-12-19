import { OsShell } from "@/features/os/os-shell";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <OsShell role="admin">{children}</OsShell>;
}
