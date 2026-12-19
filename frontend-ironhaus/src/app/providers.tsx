"use client";

import { AuthProvider } from "@/features/auth/auth-provider";
import { DemoDataProvider } from "@/features/demo/data-provider";
import { BrandProvider } from "@/features/ironhaus/brand-context";

export function Providers({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <AuthProvider>
      <DemoDataProvider>
        <BrandProvider>{children}</BrandProvider>
      </DemoDataProvider>
    </AuthProvider>
  );
}
