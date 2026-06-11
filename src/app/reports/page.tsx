"use client";

import React, { useMemo } from "react";
import { useDashboard } from "@/context/DashboardContext";
import {
  Download,
  FileSpreadsheet,
  FileText,
  FileDown,
  BarChart3,
  TrendingUp,
  Building2,
  Users,
  Award,
} from "lucide-react";

export default function ReportsPage() {
  const { organizations, users, plans } = useDashboard();

  // 1. Organization Reports Calcs
  const activeOrgsCount = organizations.filter((o) => o.status === "active").length;
  const suspendedOrgsCount = organizations.filter((o) => o.status === "suspended").length;
  const trialOrgsCount = organizations.filter((o) => o.status === "active" && o.trialStatus === "trial").length;
  const expiredTrialsCount = organizations.filter((o) => o.status === "active" && o.trialStatus === "expired").length;

  // 2. User Reports Calcs
  const totalUsersCount = users.length;
  const activeUsersCount = users.filter((u) => u.status === "active").length;
  const suspendedUsersCount = users.filter((u) => u.status === "suspended").length;

  // 3. Subscription Reports Calcs
  const paidOrgsCount = organizations.filter((o) => o.status === "active" && o.trialStatus === "paid").length;
  const conversionRate = useMemo(() => {
    const totalEndedOrPaid = organizations.filter(
      (o) => o.trialStatus === "paid" || o.trialStatus === "expired"
    ).length;
    const paid = organizations.filter((o) => o.trialStatus === "paid").length;
    if (totalEndedOrPaid === 0) return "0%";
    return `${((paid / totalEndedOrPaid) * 100).toFixed(1)}%`;
  }, [organizations]);

  const monthlyRevenue = useMemo(() => {
    return organizations
      .filter((o) => o.status === "active" && o.trialStatus === "paid")
      .reduce((sum, org) => {
        const plan = plans.find((p) => p.id === org.planId);
        return sum + (plan ? plan.price : 0);
      }, 0);
  }, [organizations, plans]);

  // Export functions (fully functioning file generators!)
  const downloadFile = (content: string, fileName: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    let csvContent = "Report: Ingenspark Platform Tenant Audit\n";
    csvContent += `Generated: ${new Date().toISOString().split("T")[0]}\n\n`;
    csvContent += "Organization Name,Billing Email,Plan Category,Users,Status,Trial Status,Created Date\n";

    organizations.forEach((org) => {
      const plan = plans.find((p) => p.id === org.planId);
      csvContent += `"${org.name.replace(/"/g, '""')}",${org.email},"${plan?.name || "None"}",${org.userCount}/${org.maxUsers},${org.status},${org.trialStatus},${org.createdAt.split("T")[0]}\n`;
    });

    downloadFile(csvContent, `Ingenspark-organizations-report-${Date.now()}.csv`, "text/csv;charset=utf-8;");
  };

  const exportExcel = () => {
    let excelContent = "Report: Ingenspark User Audits\n";
    excelContent += `Generated: ${new Date().toISOString().split("T")[0]}\n\n`;
    excelContent += "User Name\tEmail\tOrganization\tRole\tStatus\tCreated Date\n";

    users.forEach((user) => {
      excelContent += `${user.name}\t${user.email}\t${user.orgName}\t${user.role}\t${user.status}\t${user.createdAt.split("T")[0]}\n`;
    });

    downloadFile(excelContent, `Ingenspark-users-audit-${Date.now()}.xls`, "application/vnd.ms-excel;charset=utf-8;");
  };

  const exportPDFText = () => {
    let pdfContent = `====================================================\n`;
    pdfContent += `            Ingenspark SaaS PLATFORM STATUS REPORT       \n`;
    pdfContent += `====================================================\n`;
    pdfContent += `Generated: ${new Date().toLocaleString()}\n\n`;

    pdfContent += `1. TENANT METRICS\n`;
    pdfContent += `----------------------------------------------------\n`;
    pdfContent += `- Active Organizations:    ${activeOrgsCount}\n`;
    pdfContent += `- Suspended Organizations: ${suspendedOrgsCount}\n`;
    pdfContent += `- Free Trial Accounts:     ${trialOrgsCount}\n`;
    pdfContent += `- Expired Trial Accounts:  ${expiredTrialsCount}\n\n`;

    pdfContent += `2. USER STATISTICS\n`;
    pdfContent += `----------------------------------------------------\n`;
    pdfContent += `- Total Registered Users:  ${totalUsersCount}\n`;
    pdfContent += `- Active Users:            ${activeUsersCount}\n`;
    pdfContent += `- Suspended Users:         ${suspendedUsersCount}\n\n`;

    pdfContent += `3. BILLING & REVENUE\n`;
    pdfContent += `----------------------------------------------------\n`;
    pdfContent += `- Active Paid Customers:   ${paidOrgsCount}\n`;
    pdfContent += `- Current Monthly Revenue: $${monthlyRevenue}\n`;
    pdfContent += `- Trial-to-Paid Conversion: ${conversionRate}\n\n`;

    pdfContent += `====================================================\n`;
    pdfContent += `                    END OF REPORT                   \n`;
    pdfContent += `====================================================\n`;

    downloadFile(pdfContent, `Ingenspark-system-summary-${Date.now()}.txt`, "text/plain;charset=utf-8;");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Reports Dashboard</h1>
          <p className="text-3xs text-slate-500 mt-1">Export audits and examine conversion funnels, revenue indicators, and user counts.</p>
        </div>
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* CSV Card */}
        <div className="bg-white border border-slate-200/60 rounded-xl p-5 card-shadow text-left flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
              <FileDown className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold text-slate-800">Organizations Registry</h3>
            <p className="text-4xs text-slate-400 mt-1">Download a full data register of organizations, status markers, limits, and admin emails.</p>
          </div>
          <button
            onClick={exportCSV}
            className="mt-5 w-full flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg py-2 text-xs font-semibold shadow-2xs transition-colors"
          >
            <Download className="w-4 h-4" /> Export CSV File
          </button>
        </div>

        {/* Excel Card */}
        <div className="bg-white border border-slate-200/60 rounded-xl p-5 card-shadow text-left flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold text-slate-800">User Audit Roll</h3>
            <p className="text-4xs text-slate-400 mt-1">Generate a tab-delimited Excel-compatible sheet containing user profiles and metadata.</p>
          </div>
          <button
            onClick={exportExcel}
            className="mt-5 w-full flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg py-2 text-xs font-semibold shadow-2xs transition-colors"
          >
            <Download className="w-4 h-4" /> Export Excel Sheet
          </button>
        </div>

        {/* PDF Card */}
        <div className="bg-white border border-slate-200/60 rounded-xl p-5 card-shadow text-left flex flex-col justify-between">
          <div>
            <div className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-xs font-bold text-slate-800">System Metrics Summary</h3>
            <p className="text-4xs text-slate-400 mt-1">Download a formatted textual report outlining growth KPIs, conversion rates, and revenue.</p>
          </div>
          <button
            onClick={exportPDFText}
            className="mt-5 w-full flex items-center justify-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg py-2 text-xs font-semibold shadow-2xs transition-colors"
          >
            <Download className="w-4 h-4" /> Export Summary Document
          </button>
        </div>
      </div>

      {/* Numerical Reports Lists */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Organizations Summary */}
        <div className="bg-white border border-slate-200/60 rounded-xl p-5 card-shadow space-y-4">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
            <Building2 className="w-4.5 h-4.5 text-indigo-500" /> Organization Statuses
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Active Tenants</span>
              <span className="font-bold text-slate-800">{activeOrgsCount}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Suspended Tenants</span>
              <span className="font-bold text-slate-800">{suspendedOrgsCount}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Free Trials Active</span>
              <span className="font-bold text-slate-800">{trialOrgsCount}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Expired Free Trials</span>
              <span className="font-bold text-slate-800">{expiredTrialsCount}</span>
            </div>
          </div>
        </div>

        {/* Users Summary */}
        <div className="bg-white border border-slate-200/60 rounded-xl p-5 card-shadow space-y-4">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
            <Users className="w-4.5 h-4.5 text-emerald-500" /> Users Statuses
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Total Platform Users</span>
              <span className="font-bold text-slate-800">{totalUsersCount}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Active Profiles</span>
              <span className="font-bold text-slate-800">{activeUsersCount}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Suspended Access</span>
              <span className="font-bold text-slate-800">{suspendedUsersCount}</span>
            </div>
          </div>
        </div>

        {/* Subscriptions Conversion Summary */}
        <div className="bg-white border border-slate-200/60 rounded-xl p-5 card-shadow space-y-4">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
            <Award className="w-4.5 h-4.5 text-amber-500" /> Subscription & conversion
          </h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Active Subscriptions</span>
              <span className="font-bold text-slate-800">{paidOrgsCount}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Monthly Recurring Revenue</span>
              <span className="font-bold text-indigo-600">${monthlyRevenue}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Trial-to-Paid Conversion</span>
              <span className="font-bold text-emerald-600">{conversionRate}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
