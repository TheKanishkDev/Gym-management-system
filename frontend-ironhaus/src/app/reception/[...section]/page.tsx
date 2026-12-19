import { RoleWorkspace } from "@/features/os/role-workspace";

export default async function ReceptionSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}) {
  const { section } = await params;
  return <RoleWorkspace role="receptionist" section={section.join("/")} />;
}
