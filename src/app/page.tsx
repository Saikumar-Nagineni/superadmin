"use client";

import React, { useEffect, useRef } from "react";
import * as echarts from "echarts";
import { useDashboard } from "@/context/DashboardContext";
import {
  Building2,
  Users,
  CheckCircle2,
  Hourglass,
  DollarSign,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  Activity,
  Plus,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { organizations, users, plans, activityLogs } = useDashboard();

  // Refs for ECharts containers
  const tenantGrowthRef = useRef<HTMLDivElement>(null);
  const userAcquisitionRef = useRef<HTMLDivElement>(null);
  const planDistributionRef = useRef<HTMLDivElement>(null);
  const revenueTrendRef = useRef<HTMLDivElement>(null);

  // Dynamic KPI Calculations
  const totalOrgs = organizations.length;
  const totalUsers = users.length;

  const activeOrgs = organizations.filter(o => o.status === "active").length;
  const suspendedOrgs = organizations.filter(o => o.status === "suspended").length;

  const trialOrgs = organizations.filter(
    o => o.status === "active" && o.trialStatus === "trial"
  ).length;

  const expiredTrialOrgs = organizations.filter(
    o => o.status === "active" && o.trialStatus === "expired"
  ).length;

  const paidOrgs = organizations.filter(
    o => o.status === "active" && o.trialStatus === "paid"
  ).length;

  // Monthly recurring revenue (sum of active paid plan prices)
  const monthlyRevenue = organizations
    .filter(o => o.status === "active" && o.trialStatus === "paid")
    .reduce((sum, org) => {
      const plan = plans.find(p => p.id === org.planId);
      return sum + (plan ? plan.price : 0);
    }, 0);

  // Expiring Subscriptions (within 7 days)
  const expiringSubscriptions = organizations.filter(org => {
    if (org.status === "active" && org.trialStatus === "paid" && org.subscriptionEndDate) {
      const subDate = new Date(org.subscriptionEndDate);
      const diffTime = subDate.getTime() - new Date().getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 && diffDays <= 7;
    }
    return false;
  }).length;

  // KPI metadata with simulated growth rates
  const kpis = [
    {
      title: "Total Organizations",
      value: totalOrgs,
      icon: Building2,
      color: "text-indigo-600 bg-indigo-50",
      change: "+12.5%",
      isPositive: true,
      desc: "vs last month",
    },
    {
      title: "Total Users",
      value: totalUsers,
      icon: Users,
      color: "text-emerald-600 bg-emerald-50",
      change: "+18.2%",
      isPositive: true,
      desc: "vs last month",
    },
    {
      title: "Active Organizations",
      value: activeOrgs,
      icon: CheckCircle2,
      color: "text-teal-600 bg-teal-50",
      change: "+8.3%",
      isPositive: true,
      desc: "92% active rate",
    },
    {
      title: "Free Trial Orgs",
      value: trialOrgs,
      icon: Hourglass,
      color: "text-amber-600 bg-amber-50",
      change: "+5.1%",
      isPositive: true,
      desc: `${expiredTrialOrgs} expired trials`,
    },
    {
      title: "Paid Organizations",
      value: paidOrgs,
      icon: DollarSign,
      color: "text-violet-600 bg-violet-50",
      change: "+15.4%",
      isPositive: true,
      desc: `${((paidOrgs / (totalOrgs || 1)) * 100).toFixed(0)}% paid ratio`,
    },
    {
      title: "Suspended Orgs",
      value: suspendedOrgs,
      icon: AlertTriangle,
      color: "text-rose-600 bg-rose-50",
      change: "-2.4%",
      isPositive: false,
      desc: "vs last month",
    },
    {
      title: "Monthly Revenue",
      value: `$${monthlyRevenue}`,
      icon: DollarSign,
      color: "text-sky-600 bg-sky-50",
      change: "+20.1%",
      isPositive: true,
      desc: "recurring MRR",
    },
    {
      title: "Expiring Subscriptions",
      value: expiringSubscriptions,
      icon: AlertTriangle,
      color: "text-orange-600 bg-orange-50",
      change: "Warning",
      isPositive: false,
      desc: "within next 7 days",
    },
  ];

  // Dynamic Donut Chart Data (Plan distribution)
  const donutData = plans.map((plan, idx) => {
    const count = organizations.filter(o => o.planId === plan.id).length;
    const percentage = totalOrgs > 0 ? (count / totalOrgs) * 100 : 0;
    const colors = ["stroke-indigo-500", "stroke-emerald-500", "stroke-violet-500", "stroke-amber-500"];
    const textColors = ["text-indigo-600", "text-emerald-600", "text-violet-600", "text-amber-600"];
    return {
      name: plan.name,
      count,
      percentage,
      color: colors[idx % colors.length],
      textColor: textColors[idx % textColors.length],
    };
  });

  // ECharts hooks
  useEffect(() => {
    let tenantChart: echarts.ECharts | null = null;
    let userChart: echarts.ECharts | null = null;
    let planChart: echarts.ECharts | null = null;
    let mrrChart: echarts.ECharts | null = null;

    // Tooltip base theme options
    const tooltipOptions = {
      backgroundColor: "#ffffff",
      borderColor: "#e2e8f0",
      borderWidth: 1,
      textStyle: { color: "#334155", fontSize: 11, fontFamily: "sans-serif" },
      extraCssText: "box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05); border-radius: 8px; padding: 8px 12px;",
    };

    // 1. Tenant Growth Area/Line Chart
    if (tenantGrowthRef.current) {
      tenantChart = echarts.init(tenantGrowthRef.current);
      tenantChart.setOption({
        tooltip: { trigger: "axis", ...tooltipOptions },
        grid: { left: "4%", right: "4%", top: "8%", bottom: "8%", containLabel: true },
        xAxis: {
          type: "category",
          data: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          boundaryGap: false,
          axisLine: { lineStyle: { color: "#e2e8f0" } },
          axisLabel: { color: "#94a3b8", fontSize: 10 },
        },
        yAxis: {
          type: "value",
          splitLine: { lineStyle: { color: "#f1f5f9" } },
          axisLine: { show: false },
          axisLabel: { color: "#94a3b8", fontSize: 10 },
        },
        series: [
          {
            name: "Total Tenants",
            data: [
              Math.max(1, totalOrgs - 8),
              Math.max(2, totalOrgs - 6),
              Math.max(3, totalOrgs - 4),
              Math.max(4, totalOrgs - 2),
              Math.max(5, totalOrgs - 1),
              totalOrgs,
            ],
            type: "line",
            smooth: true,
            symbol: "circle",
            symbolSize: 6,
            itemStyle: { color: "#6366f1" },
            lineStyle: { width: 3 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "rgba(99, 102, 241, 0.2)" },
                { offset: 1, color: "rgba(99, 102, 241, 0.0)" },
              ]),
            },
          },
        ],
      });
    }

    // 2. User Acquisition Bar Chart
    if (userAcquisitionRef.current) {
      userChart = echarts.init(userAcquisitionRef.current);
      userChart.setOption({
        tooltip: { trigger: "axis", ...tooltipOptions },
        grid: { left: "4%", right: "4%", top: "8%", bottom: "8%", containLabel: true },
        xAxis: {
          type: "category",
          data: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          axisLine: { lineStyle: { color: "#e2e8f0" } },
          axisLabel: { color: "#94a3b8", fontSize: 10 },
        },
        yAxis: {
          type: "value",
          splitLine: { lineStyle: { color: "#f1f5f9" } },
          axisLine: { show: false },
          axisLabel: { color: "#94a3b8", fontSize: 10 },
        },
        series: [
          {
            name: "Registered Users",
            data: [
              Math.max(1, totalUsers - 20),
              Math.max(3, totalUsers - 15),
              Math.max(5, totalUsers - 10),
              Math.max(8, totalUsers - 5),
              Math.max(12, totalUsers - 2),
              totalUsers,
            ],
            type: "bar",
            barWidth: "35%",
            itemStyle: {
              color: "#10b981",
              borderRadius: [4, 4, 0, 0],
            },
          },
        ],
      });
    }

    // 3. Plan Distribution Donut Chart
    if (planDistributionRef.current) {
      planChart = echarts.init(planDistributionRef.current);
      planChart.setOption({
        tooltip: { trigger: "item", ...tooltipOptions },
        legend: {
          bottom: "0%",
          left: "center",
          itemWidth: 8,
          itemHeight: 8,
          textStyle: { color: "#64748b", fontSize: 10, fontFamily: "sans-serif" },
        },
        color: ["#6366f1", "#10b981", "#8b5cf6", "#f59e0b"],
        series: [
          {
            name: "Plan Share",
            type: "pie",
            radius: ["50%", "72%"],
            center: ["50%", "42%"],
            avoidLabelOverlap: false,
            itemStyle: {
              borderRadius: 6,
              borderColor: "#ffffff",
              borderWidth: 2,
            },
            label: { show: false, position: "center" },
            emphasis: {
              label: {
                show: true,
                fontSize: "12",
                fontWeight: "bold",
                color: "#1e293b",
                formatter: "{b}\n{c} Orgs",
              },
            },
            data: donutData.map(d => ({ value: d.count, name: d.name })),
          },
        ],
      });
    }

    // 4. Revenue Trend Area Chart
    if (revenueTrendRef.current) {
      mrrChart = echarts.init(revenueTrendRef.current);
      mrrChart.setOption({
        tooltip: { trigger: "axis", ...tooltipOptions },
        grid: { left: "3%", right: "3%", top: "8%", bottom: "8%", containLabel: true },
        xAxis: {
          type: "category",
          data: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
          boundaryGap: false,
          axisLine: { lineStyle: { color: "#e2e8f0" } },
          axisLabel: { color: "#94a3b8", fontSize: 10 },
        },
        yAxis: {
          type: "value",
          splitLine: { lineStyle: { color: "#f1f5f9" } },
          axisLine: { show: false },
          axisLabel: { color: "#94a3b8", fontSize: 10 },
        },
        series: [
          {
            name: "Monthly Revenue (MRR)",
            data: [
              Math.max(0, monthlyRevenue - 400),
              Math.max(0, monthlyRevenue - 300),
              Math.max(0, monthlyRevenue - 200),
              Math.max(0, monthlyRevenue - 100),
              Math.max(0, monthlyRevenue - 50),
              monthlyRevenue,
            ],
            type: "line",
            smooth: true,
            symbol: "circle",
            symbolSize: 6,
            itemStyle: { color: "#10b981" },
            lineStyle: { width: 3 },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: "rgba(16, 185, 129, 0.2)" },
                { offset: 1, color: "rgba(16, 185, 129, 0.0)" },
              ]),
            },
          },
        ],
      });
    }

    // Resize triggers
    const handleResize = () => {
      tenantChart?.resize();
      userChart?.resize();
      planChart?.resize();
      mrrChart?.resize();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      tenantChart?.dispose();
      userChart?.dispose();
      planChart?.dispose();
      mrrChart?.dispose();
      window.removeEventListener("resize", handleResize);
    };
  }, [totalOrgs, totalUsers, monthlyRevenue, donutData]);

  return (
    <div className="space-y-6">
      {/* Top Banner Row */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Platform Analytics</h1>
          <p className="text-3xs text-slate-500 mt-1">Real-time statistics across tenants and modules.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/organizations"
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3.5 py-1.5 text-xs font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4" /> Add Organization
          </Link>
        </div>
      </div>

      {/* 8 KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div
              key={idx}
              className="bg-white rounded-xl border border-slate-200/60 p-4 card-shadow card-hover-shadow relative overflow-hidden flex flex-col justify-between"
            >
              <div className="flex items-center justify-between">
                <span className="text-3xs font-medium text-slate-400 uppercase tracking-wider">{kpi.title}</span>
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${kpi.color}`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-lg font-bold text-slate-800 tracking-tight">{kpi.value}</span>
                <span
                  className={`text-4xs font-semibold flex items-center ${
                    kpi.isPositive ? "text-emerald-600" : "text-rose-600"
                  }`}
                >
                  {kpi.isPositive ? (
                    <ArrowUpRight className="w-3 h-3 mr-0.5" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 mr-0.5" />
                  )}
                  {kpi.change}
                </span>
              </div>
              <p className="text-4xs text-slate-400 mt-1">{kpi.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Organization & User Growth Charts */}
        <div className="bg-white p-5 border border-slate-200/60 rounded-xl card-shadow lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-500" /> Platform Growth Trends
            </h2>
            <div className="flex gap-1 bg-slate-50 border border-slate-200 rounded-lg p-0.5 text-4xs font-medium">
              <button className="px-2.5 py-1.5 bg-white text-slate-700 rounded-md shadow-2xs">6 Months</button>
              <button className="px-2.5 py-1.5 text-slate-400 hover:text-slate-600">12 Months</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {/* ECharts Line Chart for Organization Growth */}
            <div className="space-y-2 text-center">
              <span className="text-3xs font-semibold text-slate-400 uppercase tracking-wider">Tenant Growth</span>
              <div className="h-44 bg-slate-50/25 rounded-lg border border-slate-100 p-1">
                <div ref={tenantGrowthRef} className="w-full h-full" />
              </div>
            </div>

            {/* ECharts Bar Chart for User Growth */}
            <div className="space-y-2 text-center">
              <span className="text-3xs font-semibold text-slate-400 uppercase tracking-wider">User Acquisition</span>
              <div className="h-44 bg-slate-50/25 rounded-lg border border-slate-100 p-1">
                <div ref={userAcquisitionRef} className="w-full h-full" />
              </div>
            </div>
          </div>
        </div>

        {/* Plan Distribution Donut Chart */}
        <div className="bg-white p-5 border border-slate-200/60 rounded-xl card-shadow flex flex-col justify-between">
          <h2 className="text-sm font-semibold text-slate-800 tracking-tight">Plan Distribution</h2>
          <div className="h-56 relative mt-4">
            <div ref={planDistributionRef} className="w-full h-full" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Revenue Trend Chart */}
        <div className="bg-white p-5 border border-slate-200/60 rounded-xl card-shadow lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800 tracking-tight">Monthly Recurring Revenue (MRR)</h2>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-full">
              Current MRR: ${monthlyRevenue}
            </span>
          </div>

          <div className="h-48 bg-slate-50/25 border border-slate-100 rounded-lg p-1">
            <div ref={revenueTrendRef} className="w-full h-full" />
          </div>
        </div>

        {/* Recent Activities Timeline Feed */}
        <div className="bg-white p-5 border border-slate-200/60 rounded-xl card-shadow flex flex-col h-full">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <Activity className="w-4.5 h-4.5 text-indigo-500 animate-pulse" /> Activity Feed
            </h2>
            <span className="text-4xs text-slate-400 font-medium hover:underline cursor-pointer">
              View History
            </span>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto max-h-56 pr-1">
            {activityLogs.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">No recent activity.</div>
            ) : (
              activityLogs.map((log) => (
                <div key={log.id} className="relative flex gap-3 pb-1">
                  {/* Circular icon indicator */}
                  <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0 text-indigo-600 mt-0.5">
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-left flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700 truncate">{log.action}</span>
                      <span className="text-5xs text-slate-400 font-medium ml-2">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-3xs text-slate-500 mt-0.5 leading-normal">{log.details}</p>
                    <span className="text-4xs text-indigo-500 font-semibold block mt-0.5">by {log.performedBy}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
