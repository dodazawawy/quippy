import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quippy",
  description: "A quick party game for clever answers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="font-fredoka min-h-screen bg-bg-dark overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
