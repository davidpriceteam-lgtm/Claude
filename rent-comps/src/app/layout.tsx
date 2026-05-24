import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rent Comps",
  description: "Multifamily rent comp underwriting",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="h-screen overflow-hidden">{children}</body>
    </html>
  );
}
