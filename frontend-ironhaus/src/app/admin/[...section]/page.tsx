import { RoleWorkspace } from "@/features/os/role-workspace";

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}) {
  const { section } = await params;
  return <RoleWorkspace role="admin" section={section.join("/")} />;
}
