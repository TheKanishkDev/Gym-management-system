import { RoleWorkspace } from "@/features/os/role-workspace";

export default async function MemberSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}) {
  const { section } = await params;
  return <RoleWorkspace role="member" section={section.join("/")} />;
}
