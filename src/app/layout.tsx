import type { Metadata } from "next";
import "./globals.css";
import { SkinProvider } from "@/context/SkinContext";

export const metadata: Metadata = {
  title: "Social Media Message Simulator",
  description:
    "Create high-quality social media chat simulations for promotions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <SkinProvider>{children}</SkinProvider>
      </body>
    </html>
  );
}
