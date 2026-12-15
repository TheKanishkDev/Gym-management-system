import type { Metadata } from "next";
import { PublicSite } from "@/features/public-site/public-site";

export const metadata: Metadata = {
  title: "Neeraj Fitness — Train With Intent",
  description: "Step into Neeraj Fitness. Find your rhythm, train with purpose, and build a little stronger one session at a time.",
};

export default function HomePage() {
  return <PublicSite />;
}
