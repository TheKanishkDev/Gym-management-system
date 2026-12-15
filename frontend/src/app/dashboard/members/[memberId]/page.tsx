"use client";

import { useParams } from "next/navigation";
import { ProtectedLayout } from "@/features/auth/protected-layout";
import { MemberDetail } from "@/features/platform/workspace";

function MemberContent() {
  const { memberId } = useParams<{ memberId: string }>();
  return <MemberDetail memberId={memberId}/>;
}

export default function MemberPage() {
  return <ProtectedLayout><MemberContent/></ProtectedLayout>;
}
