import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SkinProvider } from "@/context/SkinContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Social Media Message Simulator",
  description: "Create high-quality social media chat simulations for promotions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SkinProvider>
          {children}
        </SkinProvider>
      </body>
    </html>
  );
}
