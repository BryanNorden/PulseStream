import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "PulseStream Dashboard",
  description: "Monitor and control live game data"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-gray-100">
        <main className="min-h-screen p-4 font-sans">{children}</main>
      </body>
    </html>
  );
}
