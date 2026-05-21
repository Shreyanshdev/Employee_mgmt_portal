"use client";

import { useState, useEffect } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { BankDetailsBanner } from "./bank-details-banner";

interface EmployeeShellProps {
  user: { fullName: string; email: string; role: string };
  children: React.ReactNode;
}

export function EmployeeShell({ user, children }: EmployeeShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Sync with localStorage so main content area doesn't flash on refresh
  useEffect(() => {
    const saved = localStorage.getItem("hrflow_sidebar_collapsed");
    if (saved === "true") setSidebarCollapsed(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#FCFCFD] text-[#1D1B20] antialiased flex">
      <Sidebar
        role="EMPLOYEE"
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
        onCollapseChange={setSidebarCollapsed}
      />
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)] ${sidebarCollapsed ? "lg:pl-20" : "lg:pl-64"}`}
      >
        <Header user={user} onMenuOpen={() => setMobileOpen(true)} />
        <BankDetailsBanner />
        <main className="flex-1 p-4 sm:p-6 md:p-8 lg:p-10 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
