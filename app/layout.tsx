import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Our Story — a living love letter",
  description: "A private, heirloom archive for the little moments that became a life."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
