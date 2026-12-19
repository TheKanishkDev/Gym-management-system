import { OsShell } from "@/features/os/os-shell";

export default function MemberLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <OsShell role="member">{children}</OsShell>;
}
