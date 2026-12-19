import { RoleWorkspace } from "@/features/os/role-workspace";

export default async function TrainerSectionPage({
  params,
}: {
  params: Promise<{ section: string[] }>;
}) {
  const { section } = await params;
  return <RoleWorkspace role="trainer" section={section.join("/")} />;
}
