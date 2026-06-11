"use client";

import React, { useState, useEffect, useRef } from "react";
import { Search, Bell, LogOut, ShieldAlert, Sparkles, Building2, User, ChevronDown, Check, Info } from "lucide-react";
import { useDashboard } from "@/context/DashboardContext";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface HeaderProps {
  isCollapsed: boolean;
}

export const Header: React.FC<HeaderProps> = ({ isCollapsed }) => {
  const router = useRouter();
  const { organizations, users, activityLogs, toggleOrgStatus } = useDashboard();

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Notifications state
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState<any[]>([]);
  const notificationsRef = useRef<HTMLDivElement>(null);

  // Profile state
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Generate alerts dynamically from real context data
  useEffect(() => {
    const alerts: any[] = [];

    // Check for expiring subscriptions (within 7 days)
    organizations.forEach(org => {
      if (org.status === "active") {
        if (org.trialStatus === "paid" && org.subscriptionEndDate) {
          const subDate = new Date(org.subscriptionEndDate);
          const diffTime = subDate.getTime() - new Date().getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          if (diffDays > 0 && diffDays <= 7) {
            alerts.push({
              id: `alert-sub-${org.id}`,
              type: "warning",
              title: "Subscription Expiring",
              message: `${org.name} subscription expires in ${diffDays} days.`,
              time: "Action required",
              link: `/organizations`
            });
          }
        } else if (org.trialStatus === "trial") {
          const trialDate = new Date(org.trialEndDate);
          const diffTime = trialDate.getTime() - new Date().getTime();
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          if (diffDays > 0 && diffDays <= 3) {
            alerts.push({
              id: `alert-trial-${org.id}`,
              type: "info",
              title: "Trial Ending Soon",
              message: `${org.name}'s trial ends in ${diffDays} days.`,
              time: "Follow up",
              link: `/organizations`
            });
          } else if (diffDays <= 0) {
            alerts.push({
              id: `alert-expired-${org.id}`,
              type: "danger",
              title: "Trial Expired",
              message: `${org.name}'s trial has expired.`,
              time: "Critical",
              link: `/organizations`
            });
          }
        }
      }
    });

    // Add recent activity logs as standard alerts (first 3)
    activityLogs.slice(0, 3).forEach((log, index) => {
      alerts.push({
        id: `alert-log-${index}`,
        type: "log",
        title: log.action,
        message: log.details,
        time: new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        link: "/"
      });
    });

    setUnreadNotifications(alerts);
  }, [organizations, activityLogs]);

  // Search filter
  const filteredOrgs = searchQuery
    ? organizations.filter(org => org.name.toLowerCase().includes(searchQuery.toLowerCase()) || org.email.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const filteredUsers = searchQuery
    ? users.filter(user => user.name.toLowerCase().includes(searchQuery.toLowerCase()) || user.email.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  const handleLogout = () => {
    // Clear state or simple alerts
    if (confirm("Are you sure you want to log out of Super Admin?")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <header className={`fixed top-0 right-0 h-16 bg-white border-b border-slate-200/80 z-20 flex items-center justify-between px-6 transition-all duration-300 ${isCollapsed ? "left-16" : "left-64"
      }`}>
      {/* Search Bar */}
      <div ref={searchRef} className="relative w-80 max-w-lg md:w-96">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search organizations, admins, users..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSearchResults(true);
            }}
            onFocus={() => setShowSearchResults(true)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        {/* Global Search Results Popup */}
        {showSearchResults && searchQuery && (
          <div className="absolute top-12 left-0 w-full bg-white border border-slate-200 rounded-lg shadow-xl max-h-96 overflow-y-auto z-50 p-2 animate-slide-down">
            {filteredOrgs.length === 0 && filteredUsers.length === 0 ? (
              <div className="py-4 text-center text-sm text-slate-400">No matches found for &quot;{searchQuery}&quot;</div>
            ) : (
              <div>
                {filteredOrgs.length > 0 && (
                  <div className="mb-2">
                    <h3 className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Organizations</h3>
                    {filteredOrgs.map(org => (
                      <Link
                        key={org.id}
                        href={`/organizations`}
                        onClick={() => {
                          setSearchQuery("");
                          setShowSearchResults(false);
                        }}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                          <Building2 className="w-4 h-4" />
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-medium text-slate-800">{org.name}</p>
                          <p className="text-3xs text-slate-400">{org.email}</p>
                        </div>
                        <span className={`ml-auto text-3xs px-2 py-0.5 rounded-full font-medium capitalize ${org.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}>
                          {org.status}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {filteredUsers.length > 0 && (
                  <div>
                    <h3 className="px-3 py-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider">Users</h3>
                    {filteredUsers.map(u => (
                      <Link
                        key={u.id}
                        href={`/organizations`}
                        onClick={() => {
                          setSearchQuery("");
                          setShowSearchResults(false);
                        }}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
                      >
                        <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500">
                          <User className="w-4 h-4" />
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-medium text-slate-800">{u.name}</p>
                          <p className="text-3xs text-slate-400">{u.email} • {u.orgName}</p>
                        </div>
                        <span className="ml-auto text-3xs text-slate-400 font-medium">
                          {u.role}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Utility Actions */}
      <div className="flex items-center gap-4">
        {/* Active Alerts Dropdown */}
        <div ref={notificationsRef} className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unreadNotifications.length > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-600 rounded-full animate-pulse" />
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-12 w-80 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-2 max-h-[420px] overflow-y-auto animate-slide-down">
              <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100 mb-2">
                <span className="text-xs font-semibold text-slate-800">Alerts & Notifications</span>
                <span className="text-3xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold">{unreadNotifications.length} Active</span>
              </div>
              <div className="space-y-1.5">
                {unreadNotifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400">All systems operational. No active issues.</div>
                ) : (
                  unreadNotifications.map(notification => (
                    <Link
                      key={notification.id}
                      href={notification.link}
                      onClick={() => setShowNotifications(false)}
                      className="flex gap-2.5 p-2 rounded-lg hover:bg-slate-50 transition-colors border-l-2 border-slate-100 border-l-indigo-500"
                    >
                      <div className="mt-0.5 text-indigo-500">
                        {notification.type === "warning" ? (
                          <ShieldAlert className="w-4 h-4 text-amber-500" />
                        ) : notification.type === "danger" ? (
                          <ShieldAlert className="w-4 h-4 text-rose-500" />
                        ) : (
                          <Info className="w-4 h-4 text-indigo-500" />
                        )}
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-semibold text-slate-800">{notification.title}</p>
                        <p className="text-3xs text-slate-500 leading-normal">{notification.message}</p>
                        <span className="text-4xs text-slate-400 font-medium block mt-1">{notification.time}</span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Vertical Divider */}
        <div className="w-px h-5 bg-slate-200" />

        {/* User Account / Profile Menu */}
        <div ref={profileRef} className="relative">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-slate-100 transition-colors text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
              SA
            </div>
            <div className="hidden sm:block leading-none pr-1">
              <p className="text-xs font-semibold text-slate-800">Super Admin</p>
              <p className="text-4xs text-slate-400 mt-0.5">Platform Controller</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 top-12 w-48 bg-white border border-slate-200 rounded-lg shadow-xl z-50 p-1 animate-slide-down">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-xs font-semibold text-slate-700">Ingenspark SuperAdmin</p>
                <p className="text-3xs text-slate-400">System Role</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setShowProfileMenu(false)}
                className="flex items-center gap-2 px-3 py-2 text-xs text-slate-600 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
              >
                Profile Settings
              </Link>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  handleLogout();
                }}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs text-rose-600 rounded-lg hover:bg-rose-50 transition-colors text-left"
              >
                <LogOut className="w-3.5 h-3.5" />
                Reset System Data
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
