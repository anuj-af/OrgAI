import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OrgAI - AI Software Organization",
  description: "A transparent AI startup simulator that turns founder prompts into inspectable SDD artifacts.",
  icons: {
    icon: "/OrgAI-Logo.png",
    apple: "/OrgAI-Logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
