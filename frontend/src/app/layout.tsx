import type { Metadata, Viewport } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Neeraj Fitness — Train With Intent",
  description: "A place to build strength, find your rhythm, and train with purpose.",
};

export const viewport: Viewport = {
  themeColor: "#0b0f0d",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
