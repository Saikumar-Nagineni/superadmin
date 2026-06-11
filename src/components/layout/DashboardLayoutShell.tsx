"use client";

import React, { useState } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";

export const DashboardLayoutShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      {/* Left Sidebar Navigation */}
      <Sidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? "pl-16" : "pl-64"
          }`}
      >
        {/* Top Header Navigation */}
        <Header isCollapsed={isCollapsed} />

        {/* Content Body Container */}
        <main className="flex-1 pt-24 px-6 pb-12 overflow-y-auto w-full ">  {/* max-w-7xl mx-auto*/}
          {children}
        </main>
      </div>
    </div>
  );
};
