import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@radix-ui/themes/styles.css";
import "reactflow/dist/style.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Team Skill Matrix Graph",
  description: "Interactive graph for visualizing people, skills, and proficiency levels.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
