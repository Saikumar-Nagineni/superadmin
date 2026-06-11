"use client";

import React, { useState } from "react";
import { useDashboard } from "@/context/DashboardContext";
import {
  Save,
  Bell,
  Mail,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Sliders,
  CheckCircle2,
} from "lucide-react";

export default function SettingsPage() {
  const { settings, updateSettings } = useDashboard();

  // Local Form state
  const [formData, setFormData] = useState({ ...settings });
  const [showToast, setShowToast] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  };

  const handleToggle = (key: "notificationEmails" | "notificationPlatform" | "notificationSlack") => {
    setFormData((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto text-left relative">
      {/* Toast Notification */}
      {showToast && (
        <div className="fixed top-6 right-6 z-50 bg-emerald-600 text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-2 animate-slide-down text-xs font-semibold">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          Settings saved successfully! New organizations will inherit these defaults.
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">System Settings</h1>
          <p className="text-3xs text-slate-500 mt-1">Manage platform defaults, communication rules, templates, and limits.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Card 1: Default Quotas & Limits */}
        <div className="bg-white rounded-xl border border-slate-200/60 p-5 card-shadow space-y-4">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
            <Sliders className="w-4.5 h-4.5 text-indigo-500" /> Default Account Quotas
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Default Trial Duration (Days)</label>
              <input
                type="number"
                value={formData.defaultTrialDuration}
                onChange={(e) => setFormData({ ...formData, defaultTrialDuration: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              <span className="text-4xs text-slate-400">Sets the length of initial evaluations for new signups.</span>
            </div>

            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Default User Limit</label>
              <input
                type="number"
                value={formData.defaultUserLimit}
                onChange={(e) => setFormData({ ...formData, defaultUserLimit: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              <span className="text-4xs text-slate-400">Sets maximum seats allowed on standard sandbox accounts.</span>
            </div>

            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Max Trial Extension Limit (Days)</label>
              <input
                type="number"
                value={formData.trialExtensionLimit}
                onChange={(e) => setFormData({ ...formData, trialExtensionLimit: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              <span className="text-4xs text-slate-400">Maximum extension days permitted per trial extension ticket.</span>
            </div>
          </div>
        </div>

        {/* Card 2: Notification Preferences */}
        <div className="bg-white rounded-xl border border-slate-200/60 p-5 card-shadow space-y-4">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
            <Bell className="w-4.5 h-4.5 text-indigo-500" /> Notifications & Integrations
          </h3>

          <div className="space-y-3">
            {/* Email toggle */}
            <div
              onClick={() => handleToggle("notificationEmails")}
              className="flex items-center justify-between p-3 border border-slate-100 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <div>
                <p className="text-xs font-bold text-slate-700">Email Notifications</p>
                <p className="text-4xs text-slate-400 mt-0.5">Send transaction notifications to admins when account states shift.</p>
              </div>
              <button type="button">
                {formData.notificationEmails ? (
                  <ToggleRight className="w-7.5 h-7.5 text-emerald-600" />
                ) : (
                  <ToggleLeft className="w-7.5 h-7.5 text-slate-400" />
                )}
              </button>
            </div>

            {/* Platform toggle */}
            <div
              onClick={() => handleToggle("notificationPlatform")}
              className="flex items-center justify-between p-3 border border-slate-100 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <div>
                <p className="text-xs font-bold text-slate-700">Platform Notifications</p>
                <p className="text-4xs text-slate-400 mt-0.5">Display notifications in the Super Admin dashboard header.</p>
              </div>
              <button type="button">
                {formData.notificationPlatform ? (
                  <ToggleRight className="w-7.5 h-7.5 text-emerald-600" />
                ) : (
                  <ToggleLeft className="w-7.5 h-7.5 text-slate-400" />
                )}
              </button>
            </div>

            {/* Slack integration */}
            <div
              onClick={() => handleToggle("notificationSlack")}
              className="flex items-center justify-between p-3 border border-slate-100 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <div>
                <p className="text-xs font-bold text-slate-700">Slack Webhook alerts</p>
                <p className="text-4xs text-slate-400 mt-0.5">Push notifications to the Slack admin channel on trial expiry warnings.</p>
              </div>
              <button type="button">
                {formData.notificationSlack ? (
                  <ToggleRight className="w-7.5 h-7.5 text-emerald-600" />
                ) : (
                  <ToggleLeft className="w-7.5 h-7.5 text-slate-400" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Card 3: Email Templates */}
        <div className="bg-white rounded-xl border border-slate-200/60 p-5 card-shadow space-y-4">
          <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
            <Mail className="w-4.5 h-4.5 text-indigo-500" /> Administrative Email Templates
          </h3>
          
          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Welcome Email Template</label>
              <textarea
                rows={4}
                value={formData.welcomeEmailTemplate}
                onChange={(e) => setFormData({ ...formData, welcomeEmailTemplate: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              <span className="text-4xs text-slate-400">Parsed variables: `{"{{admin_name}}"}`, `{"{{org_name}}"}`</span>
            </div>

            <div className="space-y-1">
              <label className="text-3xs font-bold text-slate-600 uppercase tracking-wider">Suspended Notification Template</label>
              <textarea
                rows={4}
                value={formData.suspendedEmailTemplate}
                onChange={(e) => setFormData({ ...formData, suspendedEmailTemplate: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
              <span className="text-4xs text-slate-400">Parsed variables: `{"{{admin_name}}"}`, `{"{{org_name}}"}`</span>
            </div>
          </div>
        </div>

        {/* Actions bar */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="submit"
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-4 py-2 text-xs font-semibold shadow-sm transition-all hover:translate-y-[-1px]"
          >
            <Save className="w-4 h-4" /> Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}
