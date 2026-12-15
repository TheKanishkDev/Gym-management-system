"use client";

import { AuthProvider } from "@/features/auth/auth-provider";
import { MotionConfig } from "framer-motion";
import { DemoDataProvider } from "@/features/demo/data-provider";

export function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return <MotionConfig reducedMotion="user"><AuthProvider><DemoDataProvider>{children}</DemoDataProvider></AuthProvider></MotionConfig>;
}
