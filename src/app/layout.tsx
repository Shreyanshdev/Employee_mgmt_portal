import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "HRFlow — Enterprise HRMS & Payroll Portal",
  description: "Next-generation full-stack corporate operations engine.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body
        className={`
          ${geistSans.variable} 
          ${geistMono.variable} 
          font-sans 
          antialiased 
          text-[#1D1B20] 
          bg-[#FCFCFD]
          min-h-screen 
          relative 
          overflow-x-hidden
        `}
      >
        {/* ================= GLOBAL FLOATING DOT GRAVITY BACKGROUND ================= */}
        <div className="fixed inset-0 pointer-events-none opacity-40 select-none overflow-hidden z-0">

        </div>

        {/* Core application content stream layer */}
        <div className="relative z-10 min-h-screen flex flex-col">
          {/* TanStack Query, React Context Providers, and UI components hook here */}
          {children}
        </div>
      </body>
    </html>
  );
}