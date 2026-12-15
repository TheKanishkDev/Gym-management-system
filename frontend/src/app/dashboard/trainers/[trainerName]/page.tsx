"use client";

import { useParams } from "next/navigation";
import { ProtectedLayout } from "@/features/auth/protected-layout";
import { TrainerDetail } from "@/features/platform/workspace";

function TrainerContent() {
  const { trainerName } = useParams<{ trainerName: string }>();
  return <TrainerDetail trainerName={trainerName}/>;
}

export default function TrainerPage() {
  return <ProtectedLayout><TrainerContent/></ProtectedLayout>;
}
