"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";

interface SidebarProps {
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, setIsCollapsed }) => {
  const pathname = usePathname();

  const navItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Organizations", path: "/organizations", icon: Building2 },
    { name: "Users", path: "/users", icon: Users },
    { name: "Plans", path: "/plans", icon: CreditCard },
    // { name: "Reports", path: "/reports", icon: BarChart3 },
    // { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen bg-white border-r border-slate-200/80 flex flex-col transition-all duration-300 ease-in-out z-30 ${isCollapsed ? "w-16" : "w-64"
        }`}
    >
      {/* Brand Header */}
      <div className="h-16 border-b border-slate-100 flex items-center px-4 justify-between">
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
          <img
            src="/logo.png"
            alt="Ingenspark Logo"
            className="rounded-lg object-contain shrink-0"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
          {/* {!isCollapsed && (
            <span className="font-semibold text-slate-800 text-sm tracking-tight whitespace-nowrap animate-fade-in">
              Ingenspark <span className="text-2xs px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-600 font-medium ml-1">Admin</span>
            </span>
          )} */}
        </Link>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.path || (item.path !== "/" && pathname.startsWith(item.path));
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${isActive
                ? "bg-indigo-50/70 text-indigo-700 border-l-2 border-indigo-600 rounded-l-none pl-2.5"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
            >
              <Icon
                className={`w-5 h-5 shrink-0 ${isActive ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"
                  }`}
              />
              {!isCollapsed && (
                <span className="truncate transition-opacity duration-200">{item.name}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer / Collapse Toggle */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between">
        {!isCollapsed && (
          <div className="flex items-center gap-2 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600 text-xs shrink-0">
              SA
            </div>
            <div className="text-left leading-none">
              <p className="text-xs font-semibold text-slate-700 truncate w-32">Super Admin</p>
              <p className="text-3xs text-slate-400 truncate w-32">admin@accusaga.com</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors mx-auto"
          title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>
    </aside>
  );
};
