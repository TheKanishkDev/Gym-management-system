"use client";

import { useParams } from "next/navigation";
import { ProtectedLayout } from "@/features/auth/protected-layout";
import { DemoSection } from "@/features/platform/workspace";

function SectionContent() {
  const { section } = useParams<{ section: string }>();
  return <DemoSection section={section}/>;
}

export default function SectionPage() {
  return <ProtectedLayout><SectionContent/></ProtectedLayout>;
}
